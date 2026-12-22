"""Research-only local FashionCLIP CPU runner. No downloading, tracking, or closet writes.
Generate a text bank on a developer machine, then score annotated local images.
No remote model code is loaded. Only tools outside the production bundle.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import subprocess
import time
import numpy as np
from PIL import Image, ImageOps
import onnxruntime as ort
from tokenizers import Tokenizer

HERE = Path(__file__).resolve().parent
REV = "d5b311410016060dc691fcc6b9ddbc61533e64b0"
PINS = {
    "onnx/vision_model_quantized.onnx": "ffd9b2a43e4221a1252f08bd1ecb327a873f793aa118549c2bc4a8401ba41b48",
    "onnx/text_model_quantized.onnx": "2a941099c0a03b7b5535eb5e541c76170a821c1ba19169e95cf137fe064d4d3c",
    "tokenizer.json": "d2c22662278b8c26ed9ffb46428534fdda1a9f60de2fbec87b2c4377e775d1ac",
    "preprocessor_config.json": "ffa6b800ae0b149bf7b1763183e72f849206ef238337282be8afa09a9b506713",
}
VISION = "onnx/vision_model_quantized.onnx"
TEXT = "onnx/text_model_quantized.onnx"
PREPROCESS = "full-square-neutral-224-bicubic-v1"
def digest(path):
    with Path(path).open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def verified(root, relative):
    path = Path(root) / relative
    if digest(path) != PINS[relative]:
        raise ValueError("Pinned model or processor checksum differs")
    return path

def spec():
    return json.loads(subprocess.check_output(["node", str(HERE / "attribute-eval.cjs"), "protocol"]))

def session(path):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    return ort.InferenceSession(str(path), sess_options=options, providers=["CPUExecutionProvider"])

def normalize(a):
    a = np.asarray(a, dtype=np.float32)
    norm = np.linalg.norm(a, axis=-1, keepdims=True)
    if not np.all(np.isfinite(a)) or np.any(norm < 1e-8) or a.shape[-1] != 512:
        raise ValueError("Invalid embedding")
    return a / norm

def make_bank(root):
    contract = spec()
    verified(root, "preprocessor_config.json")
    tokenizer = Tokenizer.from_file(str(verified(root, "tokenizer.json")))
    # Published tokenizer uses EOS as the pad id, fixed ONNX context 77.
    tokenizer.enable_padding(length=77, pad_id=49407, pad_token="<|endoftext|>")
    tokenizer.enable_truncation(max_length=77)
    text = session(verified(root, TEXT))
    rows = [(r, f, label, prompts) for r, fields in contract["protocol"].items()
            for f, labels in fields.items() for label, prompts in labels.items()]
    # Encode in small chunks; never expose a user's image or metadata to the tokenizer.
    vectors = {}
    for i in range(0, len(rows), 8):
        batch = rows[i:i+8]
        phrases = [p for _, _, _, pp in batch for p in pp]
        ids = np.asarray([e.ids for e in tokenizer.encode_batch(phrases)], dtype=np.int64)
        emb = normalize(text.run(["text_embeds"], {"input_ids": ids})[0])
        offset = 0
        for role, field, label, prompts in batch:
            mean = normalize(emb[offset:offset+len(prompts)].mean(axis=0))
            vectors.setdefault(role, {}).setdefault(field, {})[label] = mean.tolist()
            offset += len(prompts)
    return {"version": 1, "modelRevision": REV, "textModelSha256": PINS[TEXT],
            "tokenizerSha256": PINS["tokenizer.json"], "protocolSha256": contract["protocolSha256"],
            "vectors": vectors}

def tensor(image):
    # Square letterbox is a deliberate experiment (vs stock shortest-edge center
    # crop) because crop would discard a long trouser leg. Not a garment edit.
    im = ImageOps.exif_transpose(image).convert("RGBA")
    if max(im.size) > 12000 or im.width * im.height > 40_000_000:
        raise ValueError("Image exceeds lab decode limit")
    side = max(im.size)
    square = Image.new("RGB", (side, side), (245, 244, 240))
    square.paste(im, ((side-im.width)//2, (side-im.height)//2), im)
    arr = np.asarray(square.resize((224, 224), Image.Resampling.BICUBIC), dtype=np.float32) / 255.0
    mean = np.array([.48145466,.4578275,.40821073], dtype=np.float32)
    std = np.array([.26862954,.26130258,.27577711], dtype=np.float32)
    return np.ascontiguousarray(((arr-mean)/std).transpose(2,0,1)[None,:,:,:])

def bank_vectors(bank, contract):
    if (bank.get("modelRevision") != REV or bank.get("textModelSha256") != PINS[TEXT]
        or bank.get("tokenizerSha256") != PINS["tokenizer.json"]
        or bank.get("protocolSha256") != contract["protocolSha256"] or bank.get("version") != 1):
        raise ValueError("Prompt bank provenance mismatch")
    vectors = bank["vectors"]
    if set(vectors) != set(contract["protocol"]):
        raise ValueError("Wrong bank role set")
    for role, fields in contract["protocol"].items():
        if set(vectors[role]) != set(fields):
            raise ValueError("Wrong bank field set")
        for field, labels in fields.items():
            if set(vectors[role][field]) != set(labels):
                raise ValueError("Wrong bank label set")
            for vector in vectors[role][field].values():
                if np.asarray(vector).shape != (512,):
                    raise ValueError("Wrong bank dimension")
                normalize(vector)
    return vectors

def similarities(embedding, fields):
    image = normalize(embedding)
    return {field:{label:float(np.clip(np.dot(image, normalize(vector)), -1, 1))
                   for label, vector in labels.items()} for field, labels in fields.items()}

def score(root, bank_file, manifest_file):
    contract = spec()
    bank = json.loads(Path(bank_file).read_text())
    vectors = bank_vectors(bank, contract)
    verified(root, "preprocessor_config.json")
    manifest = json.loads(Path(manifest_file).read_text())
    if manifest["split"] not in ("calibration", "holdout") or manifest["source"] not in ("synthetic", "actual-local-inference"):
        raise ValueError("Invalid split or evidence scope")
    model = verified(root, VISION)
    cold = time.perf_counter()
    vision = session(model)
    output = []
    for idx, record in enumerate(manifest["observations"]):
        if set(record) != {"path","id","garment","role","condition","view","truth"}:
            raise ValueError("Invalid local manifest observation")
        start = cold if idx == 0 else time.perf_counter()
        # Hash the identical bytes actually decoded; not a mutable path or file name.
        with Path(record["path"]).open("rb") as photo:
            image_bytes = photo.read(32 * 1024 * 1024 + 1)
        if len(image_bytes) > 32 * 1024 * 1024:
            raise ValueError("Image exceeds lab byte limit")
        image_sha = hashlib.sha256(image_bytes).hexdigest()
        with Image.open(io.BytesIO(image_bytes)) as im:
            pixels = tensor(im)
        embedding = vision.run(["image_embeds"], {"pixel_values": pixels})[0][0]
        scores = similarities(embedding, vectors[record["role"]])
        elapsed = (time.perf_counter()-start)*1000
        output.append({**{k:v for k,v in record.items() if k!="path"}, "scores":scores,
                       "imageSha256":image_sha,"timing":{"phase":"cold" if idx==0 else "warm","ms":round(elapsed,3)}})
    return {"version":1,"split":manifest["split"],
            "provenance":{"candidate":"marqo-fashionCLIP-q8","revision":REV,"modelSha256":PINS[VISION],
            "promptBankSha256":digest(bank_file),"preprocessing":PREPROCESS,"runtime":"onnxruntime-"+ort.__version__+"-cpu-2threads",
            "protocolSha256":contract["protocolSha256"],"source":manifest["source"]},"observations":output}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--model-dir", required=True)
    subs=p.add_subparsers(dest="command",required=True)
    subs.add_parser("bank")
    s=subs.add_parser("score");s.add_argument("--bank",required=True);s.add_argument("--manifest",required=True)
    args=p.parse_args()
    result=make_bank(args.model_dir) if args.command=="bank" else score(args.model_dir,args.bank,args.manifest)
    print(json.dumps(result,separators=(",",":"),allow_nan=False))
if __name__=="__main__":
    try: main()
    except Exception as e:
        # Inputs may be private. Do not disclose filenames or tracebacks in normal CLI failures.
        raise SystemExit("Local FashionCLIP execution refused: "+type(e).__name__) from None
