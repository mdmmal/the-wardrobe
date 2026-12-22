"""Reproducible non-private illustration smoke; not a held-out garment photo trial."""
import importlib.util
import json
from pathlib import Path
from PIL import Image, ImageDraw
from time import perf_counter
from hashlib import sha256
import numpy as np

HERE = Path(__file__).resolve().parent
p = importlib.util.spec_from_file_location("fashionclip_lab", HERE / "fashionclip-lab.py")
lab = importlib.util.module_from_spec(p)
p.loader.exec_module(lab)
root = HERE.parent.parent
out = HERE / "local"
out.mkdir(exist_ok=True)
model = HERE / "models/fashionclip"
bank_path = out / "fashionclip-bank.json"
bank = lab.bank_vectors(json.loads(bank_path.read_text()), lab.spec())
fixtures = [
    ("tee", "top", "tee"), ("denim", "bottom", "jeans"), ("runner", "shoe", "sneaker"),
    ("loafer", "shoe", "loafer"), ("jacket", "layer", "overshirt"), ("cap", "accessory", "cap")
]
started = perf_counter()
vision = lab.session(lab.verified(model, lab.VISION))
load_ms = (perf_counter()-started)*1000
results=[]
def check(im, case, role, expected, save_tensor=False):
    start=perf_counter()
    x=lab.tensor(im)
    embedding=vision.run(["image_embeds"], {"pixel_values":x})[0][0]
    scores=lab.similarities(embedding, bank[role])["subtype"]
    ranking=sorted(scores.items(), key=lambda p:-p[1])
    results.append({"case":case,"role":role,"expected":expected,"ranked":[[k,round(v,5)] for k,v in ranking[:3]],
                    "top1":ranking[0][0]==expected,"top3":expected in [k for k,_ in ranking[:3]],
                    "warmMs":round((perf_counter()-start)*1000,1)})
    if save_tensor:
        x.astype("<f4").tofile(out/"fashionclip-smoke-tensor.f32")
        (out/"fashionclip-smoke-embedding.json").write_text(json.dumps(lab.normalize(embedding).tolist()))
for name,role,expected in fixtures:
    with Image.open(root/"prototype/closet-v0101/thumbs"/(name+".png")) as img:
        check(img, name+"-illustration",role,expected,name=="tee")
        # Simulated poor framing plus a competing colored rectangle (not an actual garment).
        bg=Image.new("RGB",(600,720),(163,154,142));d=ImageDraw.Draw(bg)
        for i in range(0,600,90): d.line((i,0,i,720),fill=(115,111,106),width=3)
        d.rectangle((0,10,160,130),fill=(171,28,68))
        copy=img.convert("RGBA");copy.thumbnail((360,470),Image.Resampling.BICUBIC)
        bg.paste(copy,((600-copy.width)//2,(720-copy.height)//2),copy)
        check(bg,name+"-simulated-clutter",role,expected)
blank=Image.new("RGB",(320,480),(159,160,156))
check(blank,"plain-background-negative","top","unknown")
check(blank,"plain-background-negative","shoe","unknown")
report={"scope":"Real local model inference on existing non-private illustrations and simulated clutter/empty background. Not real garment photo accuracy, not statistically qualified.",
        "revision":lab.REV,"encoderLoadMs":round(load_ms,1),"bankBytes":bank_path.stat().st_size,
        "results":results}
(out/"fashionclip-smoke-report.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))

# Separate broad stress: use the canonical catalog's non-private illustration
# cells, not human-labeled actual photos. Some near-identical subtype definitions
# are inherently ambiguous, and shoe labels mostly represent sneakers.
from collections import defaultdict
catalog=json.loads((root/"app/reference-catalog.json").read_text())["entries"]
stats=defaultdict(lambda: {"count":0,"top1":0,"top3":0,"marginBelow02":0})
errors=[]
runtime_ms=[]
for entry in catalog:
    role,subtype=entry["role"],entry["subtype"]
    with Image.open(root/"docs/asset-sheets/art"/entry["board"]) as board:
        i=entry["cell"]-1; col,row=i%4,i//4
        im=board.crop((round(col*board.width/4),round(row*board.height/entry["rows"]),
                       round((col+1)*board.width/4),round((row+1)*board.height/entry["rows"])))
        start=perf_counter()
        emb=vision.run(["image_embeds"], {"pixel_values":lab.tensor(im)})[0][0]
        fields=lab.similarities(emb,bank[role])
        runtime_ms.append((perf_counter()-start)*1000)
    expected={"subtype":subtype,**{f:v for f,v in entry.get("construction",{}).items()
             if f in fields and v in fields[f]}}
    for field,target in expected.items():
        if target not in fields[field]: continue
        ranked=sorted(fields[field].items(),key=lambda p:-p[1])
        for key in (field,role+":"+field):
            st=stats[key];st["count"]+=1;st["top1"]+=ranked[0][0]==target
            st["top3"]+=target in [k for k,v in ranked[:3]]
            st["marginBelow02"]+=ranked[0][1]-ranked[1][1]<.02
        if ranked[0][0]!=target:
            errors.append({"catalogCell":entry["id"],"field":field,"expected":target,
                           "top":ranked[0][0],"margin":round(ranked[0][1]-ranked[1][1],5)})
broad={"scope":"All canonical 84 illustrated catalog cells, metadata labels as reference, role supplied. Exploratory ranking only, not calibrated probabilities, not holdout photo evidence.",
       "inferenceCount":len(runtime_ms),"aggregate":dict(stats),
       "medianWarmMs":round(float(np.median(runtime_ms)),1),"p90WarmMs":round(float(np.percentile(runtime_ms,90)),1),"errors":errors}
(out/"fashionclip-catalog-smoke.json").write_text(json.dumps(broad,indent=2)+"\n")
print(json.dumps({k:v for k,v in broad.items() if k!="errors"},indent=2))
