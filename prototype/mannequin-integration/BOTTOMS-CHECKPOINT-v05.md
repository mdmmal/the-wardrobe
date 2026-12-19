# The Wardrobe — recovered Sheet 03 bottoms checkpoint

**Package:** art-pack-0.5.0 · **Branch:** art/mannequin-integration · **Date:** 2026-12-19
**Parent verified against GitHub:** 14a2488387fee0c3ce2ac7fa11027ff4aac5cf29 (v0.4.0).
**Art-only scope:** no app file, main branch, deployment, owner approval ledger or inventory data was edited.

## Results

| Metric | v0.4.0 | v0.5.0 |
|---|---:|---:|
| Reference cells internally reviewed | 40 | 53 |
| Registered assets including original six | 46 | 59 |
| Transparent independent parts | 126 | 153 |
| Exact recipes | 205 | 311 |
| Internally reviewed exact recipes | 152 | 174 |
| Diagnostic candidates | 45 | 129 |
| Historical legacy candidates | 8 | 8 |

All 13 previously unfinished Sheet 03 assets (B01, B02, B03, B05–B13, B16) were recovered from the prior session's local files, not regenerated. They include straight, relaxed, wide and baggy denim; carpenter and cargo; wide pleated and cream relaxed tailoring; chinos; corduroy; straight open-hem fleece; tailored shorts. Native cloth traces and scoped master-only covered-body masks are independent from all shoe and top art. All sixteen Sheet 03 cells now have an internally reviewed exact recipe, not universal visual compatibility.

The recovered work contained generated source ankle fragments at nine hems. Inspection compared each extracted part on dark backing and the complete low/high-top swaps. Added individual native hem-exclusion paths to the authoring spec to remove visible skin fragments, preserving garment drape and opening and retaining the original master anatomy. No old registered artwork is modified. The narrow original tee tuck pixels have a new same-rise scoped part for B09 and B10. Full tucked shirt and linen were evaluated; B10 linen and both white shirt tuck variants remain diagnostic due to minor native side/waist traces. Belt threading on these new trousers is not implemented.

## Exact supported review subset

22 new internally reviewed exact cases: the 13 legacy tee + F05 combinations; F01 J1-inspired high top with B02/B05/B07/B08/B12/B16; F09 black penny loafer with full tucked tee for B09/B10 and tucked linen for B09. F01 under narrow leg cuts and all other new boots, clogs, shoe and waist combinations remain diagnostic until individually visually reviewed. App must enforce exact case ID, package version and its separate owner approval ledger. A compiler returning a candidate does not imply display authorization. Other tops, belts, sock states, side/back fit and arbitrary hem or rise are not implemented. No whole-outfit generated image is used in the compositor.

## Evidence

- [Independent full outfit board](evidence/bottoms-v05-outfits.jpg)
- [Native low-top hem contacts](evidence/bottoms-v05-low-hem.jpg), [high-top contacts](evidence/bottoms-v05-high-hem.jpg)
- [Native waist and hand contacts](evidence/bottoms-v05-waists.jpg)
- [Tucked full outfits (three diagnostic)](evidence/bottoms-v05-tucks.jpg), [native waist inspection](evidence/bottoms-v05-tuck-waists.jpg)
- [Original recovered visible ankle fragments](evidence/bottoms-v05-hem-before.jpg), [after removing fragments](evidence/bottoms-v05-hem-after.jpg)
- [106 exact new case statuses](evidence/bottoms-v05-support.csv)
- [Native render/determinism batches](evidence/qa-v05-new.log), [golden regression](evidence/qa-v05-golden.log), [lock + contact locality](evidence/bottoms-qa-v05.log)

QA: actual native composition twice for each of 106 added cases, source/part hashes, ownership, crop registration, original eight golden regression frames, 23 previous locality checks, 106 new compiler-to-recipe checks, 52 footwear, 12 bottom, and two tuck locality checks; 131 unauthored requests rejected. Bounds checks use visible backdrop pixels with >4 channel error to ignore subpixel alpha rounding. SHA-256 locks independently confirm original pose, all 126 v0.4 part bytes and registration entries, and 205 previous recipe records unchanged. No new browser or iPhone acceptance claimed.

Reproduce from isolated package with dependencies Node @napi-rs/canvas and Pillow:
```
node prepare.cjs
node qa.cjs
node footwear-qa.cjs
node bottoms-qa.cjs
python3 bottoms-evidence.py
```

## Next

Finalize 15 remaining Sheet 01 tops (priority T02 and T12/T13), then 16 Sheet 02 knits/outerwear in native independent parts. Extend tuck contacts and scoped belts, collar/neckline, sleeve and open jacket contacts. Material-region recoloring follows confirmed compatible base art. Owner visual approval, actual browser/device verification, and main app integration remain separate.
