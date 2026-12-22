# Phase 2 — local fashion recognition evaluation
December 22, 2026. Research checkpoint only; no runtime change or release.

## Candidate selection and actual execution

First candidate: publisher-controlled [Marqo fashionCLIP](https://huggingface.co/Marqo/marqo-fashionCLIP), Apache-2.0 model-card tag (not a completed redistribution/legal audit).
Pinned [revision d5b311410016060dc691fcc6b9ddbc61533e64b0](https://huggingface.co/Marqo/marqo-fashionCLIP/tree/d5b311410016060dc691fcc6b9ddbc61533e64b0/onnx) and actual quantized ONNX downloads verified:
- Vision: 87,301,119 bytes, SHA-256 ffd9b2a43e4221a1252f08bd1ecb327a873f793aa118549c2bc4a8401ba41b48.
- Text: 64,358,586 bytes, SHA-256 2a941099c0a03b7b5535eb5e541c76170a821c1ba19169e95cf137fe064d4d3c.
- Both encoders ran locally on Linux x86-64 CPU using ONNX Runtime 1.23.2, 2 intra-op threads; inputs fixed 77 token IDs and RGB 224×224 tensors, outputs 512-dimensional embeddings. Tokenizer and processor JSON checksum-pinned as well. No remote model code or inference service.
- One exact illustration tensor also ran using the existing lab's ONNX Runtime Web 1.31.1 single-thread **Node WASM** path. CPU/WASM normalized embedding cosine 0.9954054, not bit equality; 579 ms WASM session setup, 917 ms first inference, 937 ms second inference. These are one workstation observations, not browser or iPhone performance estimates. Runtime-specific calibration is necessary; near ties could change ranks.
- The generated text prompt bank is 1,707,435 bytes as uncompressed JSON. A prospective vision-only package would be approximately 89 MB for weights and this bank, **plus** runtime, licenses, metadata and any delivery overhead. Real phone memory and cache/delivery are not measured. Text encoder need not ship if prompts are frozen and precomputed locally; the current live app does not include either encoder or the bank.

Alternative: [Marqo fashionSigLIP](https://huggingface.co/Marqo/marqo-fashionSigLIP/tree/main/onnx) Apache-2.0 tag, quantized vision 94 MB, text 111 MB; defer until a comparable benchmark justifies the extra complexity. A generic CLIP baseline is still required; no claim of FashionCLIP superiority on our use case. A smaller encoder/quantization or different preprocessing may be evaluated separately, with new provenance and calibrated thresholds. [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/) runtime availability does not guarantee operation on the target phone.

The [published processor configuration](https://huggingface.co/Marqo/marqo-fashionCLIP/blob/d5b311410016060dc691fcc6b9ddbc61533e64b0/preprocessor_config.json) uses CLIP normalization and bicubic 224px center crop. Our experimental input instead contains the full EXIF-oriented image on a neutral square, retaining long garment ends; it does not modify the uploaded image. This is an intentional preprocessing variant, not evidence of improved recognition relative to center crop. We will compare it against the stock pipeline and actual accepted cutouts on held-out photos.

## Actual illustration evidence

These are real encoder outputs on the project's non-private illustration assets, not synthetic similarity arrays. The category was supplied; no cross-category identification, exact reference matching, model/brand or automatic record writes were tested.

| Exploratory subset | First rank correct | Top 3 |
|---|---:|---:|
| Six legacy thumbs, plus six simulated background/clutter copies | 12/12 | 12/12 |
| All 84 canonical illustrated catalog cells (different distribution from real photos) | 76/84 | 84/84 |
| Top type | 16/20 | 20/20 |
| Layer type | 17/18 | 18/18 |
| Bottom type | 20/22 | 22/22 |
| Shoe type | 15/16 | 16/16 |
| Accessory type | 8/8 | 8/8 |
| Sleeve length (recorded illustrated construction only) | 13/13 | 13/13 |
| Collar (recorded illustrated construction only) | 10/13 | 13/13 |
| Pattern (recorded illustrated construction only) | 4/4 | 4/4 |

A single flat-color image queried as two different selected roles ranked unknown first both times; this is one negative image, not two independent garment negatives. 21 of 84 subtype results had less than 0.02 cosine difference between the first and second candidate. Errors include tee versus rugby or unknown, dress shirt versus button-shirt, jacket versus overshirt, joggers versus sweatpants, and Oxford versus Derby. Ground truth is the catalog's declared labels, with possible ambiguity in appearance. This is not independent photo validation: rank 1 versus rank 3 is not a precision/coverage estimate for accepted suggestions. Native CPU median 124 ms, p90 129.2 ms over 84 illustration calls (preprocessing, measurement and scoring included); no mobile timing claim. Material appearance and denim tone prompts are present but not accuracy-tested; no exact material or wash-process claim.

## Frozen evaluation contract

The new lab is separate from app/build.py; the app's ordinary production bundle remains unchanged. Role-scoped prompts map subtype, pattern, collar and sleeve to canonical values. Separate research-only appearance labels cover visually apparent surface and denim tone/finish, not physical composition or manufacturing steps. Unknown is explicit: out-of-scope, unobservable or not applicable; a missing annotation is not unknown. No actual brand, SKU, fit, fiber, manufacture, hidden detail or user measurement predictions. Negative scenes are annotated unknown for all fields; the selected category does not mean the image is valid.

Annotate all eligible fields on photos independently of their scores, then hold out by **physical garment** (all angles, lighting, crop variants, and both original/prepared views). The lab rejects reused observation ID, garment identity and exact image SHA-256 between splits, plus inconsistent same-image/garment IDs inside a split. Near duplicates and the same garment rephotographed/reencoded still require correct human grouping, not just hashes. Use independent garment identities, negative non-garments and multi-item scenes, guided and camera-roll, low-contrast, uneven-light, paired shoes. Report roles separately, original/prepared separately and each capture condition; keep the final holdout untouched when changing prompts, model, preprocessing or thresholds. A new protocol requires a new holdout.

Fit only the calibration split to the fixed grid of raw cosine and top-two margin thresholds. When no grid point passes, the entire role/view/field abstains. Top unknown or tie -> no suggestion; no confidence probabilities. Research screen requires at least 30 distinct known and 10 distinct unknown garment IDs per field/role/view and 5 distinct per supported label, accepted precision ≥90%, known coverage ≥50%, unknown false acceptance ≤10%, group-level equivalents (all accepted predictions for a group must be correct; any unknown false accept counts; coverage requires all known observations for that group accepted), and per-label accepted precision ≥80%. These are proposed minima, **not** guarantees or calibrated confidence intervals. Report counts, raw top-1/top-3, group metrics, per-label sample counts and condition breakdown; a statistical candidate requires independent adverse-condition and phone validation, no automatic production assignment even if thresholds pass. A synthetic fixture can never return a statistical-candidate gate. Score inputs must contain every known label and unknown with finite cosine in [-1,1]. Cold/warm p50/p90 include only measured timings; missing timing is null. Frozen threshold file includes calibration and rule/label protocol fingerprints; evaluator recomputes calibration only, checks model/bank/runtime compatibility, and never tunes on holdout. The report contains only aggregates, not photo paths, image hashes, per-photo scores, IDs or embeddings. The model/score producer is local; provenance is a recorded contract, not remote attestation.

## Reproducing (developer machine, optional lab only)

From the repository root, set up the existing isolated lab and an ignored local Python environment:
```sh
cd app/vision-lab
npm ci
python3 -m venv .venv
.venv/bin/pip install -r fashionclip-requirements.txt
mkdir -p models/fashionclip/onnx local
# Download only publisher-controlled files from the exact revision below;
# the script refuses mismatched bytes. Never git-add models/, local/, .venv/.
base=https://huggingface.co/Marqo/marqo-fashionCLIP/resolve/d5b311410016060dc691fcc6b9ddbc61533e64b0
for f in tokenizer.json preprocessor_config.json onnx/vision_model_quantized.onnx onnx/text_model_quantized.onnx; do
  curl -fL "$base/$f" -o "models/fashionclip/$f" || exit 1
done
.venv/bin/python fashionclip-lab.py --model-dir models/fashionclip bank > local/fashionclip-bank.json
.venv/bin/python fashionclip-smoke.py
node fashionclip-wasm-smoke.cjs
node attribute-eval.cjs protocol > local/attribute-protocol.json
```

For a separately annotated trial, prepare two private local JSON manifests with split (calibration or holdout), source (actual-local-inference or synthetic) and observations (id, garment identity, role, condition, view original/prepared, truth map from the protocol, path to local image). Use opaque IDs, not personal names. Label actual-local-inference only for genuinely annotated actual-photo evidence; this label alone cannot prove independent collection. Run both split commands in the same pinned environment. Keep the raw manifests, score files, thresholds and bank under ignored local/; do not upload them or use the owner's closet data.
```sh
for split in calibration holdout; do
  .venv/bin/python fashionclip-lab.py --model-dir models/fashionclip score \
    --bank local/fashionclip-bank.json --manifest "local/$split-manifest.json" > "local/$split-scores.json" || exit 1
done
node attribute-eval.cjs freeze local/calibration-scores.json > local/frozen.json
node attribute-eval.cjs evaluate local/calibration-scores.json local/holdout-scores.json local/frozen.json > local/report.json
```
A no-write smoke using the same local illustration in both manifests rejected exact duplicate bytes despite differing IDs; source tests use fabricated scores to verify threshold freeze, split leakage, unknown/near-tie handling, underpowered strata, malformed scores, provenance, grouped/label coverage and aggregate contract. They are not model accuracy measurements.

## Disposition

Keep FashionCLIP as the first research candidate for optional reviewed suggestions, not automated assignment. Next: robust independent annotated real-photo benchmark (including similar neutral backgrounds, dark garments, washed fabrics and paired shoes), generic baseline, stock vs full-square vs accepted cutout, browser-runtime consistency, phone memory/download/latency qualification, and release-safe on-device delivery. Do not ask owner to re-add wardrobe items while P0 image persistence remains open. Do not inject inferred type/wash/material, reference or mannequin mapping into stored records. Model downloads and prompt bank not shipped, no recurring API cost, no private data, no app/schema or art branch changes. Source suite passed 44/44 commands / 170 PASS lines; PWA build unchanged 8c694231b2cbbd1a80d6. Prior hosted CI run 51179787448 all three jobs failed; local managed browser install failed HTTP 403, Chromium/WebKit app regressions NOT RUN, no release.
