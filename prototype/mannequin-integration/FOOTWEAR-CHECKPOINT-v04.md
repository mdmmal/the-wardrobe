# The Wardrobe — footwear and hem contact checkpoint

**Package:** `art-pack-0.4.0` · **Branch:** `art/mannequin-integration` · **Date:** 2026-12-18  
**Parent:** `4adbc9239e91950a48a3b65192751ed4d702a4fd`  
**Scope:** isolated art package only, in response to main's `docs/41-art-session-next-assignment.md`. No active-app modification, merge, inventory mapping, recommendation or release changes.

## Result

40 of 84 board cells prepared and internally visually reviewed in at least one exact case (47.6%): all 16 footwear designs, 3 of 16 Sheet 03 bottoms, 1 of 16 Sheet 01 tops and all 20 supplemental designs. 44 are reference-only. The 14 new footwear designs and 3 new bottoms are additional to the previous 23; no duplication of legacy pieces or whole-outfit source images is counted.

| Measure | v0.3 | v0.4 |
|---|---:|---:|
| Prepared/reviewed board cells | 23 | 40 |
| Registered assets including original six | 29 | 46 |
| Transparent art/contact parts | 61 | 126 |
| Exact composition recipes | 77 | 205 |
| Internally reviewed exact recipes | 51 | 152 |
| Diagnostic candidates | 18 | 45 |
| Historical legacy candidates | 8 | 8 |

Of 125 new footwear/contact-family recipes, 98 are internally reviewed, 27 remain diagnostic; all three new bottom template cases were internally reviewed. The 29 family/template states not authored are explicitly unsupported; arbitrary states outside the matrix are not supported by inference. **Reviewed means internal art review, not owner acceptance, device approval, or app import.** A case recipe changes only assets/version, scoped operations and presentation specified in the manifest; the app session must continue to enforce its owner ledger and exact version pin.

## Reproducibility and scope

`manifest.json` is generated rather than handwritten. Every part is cropped RGBA with registered top-left origin, pixel dimensions, SHA-256, owner, purpose and operation; provenance includes source cell, raw derivative hash and model-reference links where applicable. The master is `pilot-front-a-v3`, 992 × 1585, SHA-256 `1d3609601e89b09620f080538a7c23d2313c6a709f577f74f49078a5033659e9`. The source generation prompts describe the native fixed mannequin and existing board cell. Full worn derivatives are **authoring sources only**, never compositor output or runtime assets. No reference board was regenerated.

The seven sneaker derivatives are 1008 × 1560; others are 992 × 1586. The extraction uses individually authored collar curves, side-local source-alpha and translation in native coordinates. No global scaling, rotation, copied source mannequin, or flat-lay paste is used. Each of the fourteen shoes has two independent visible parts plus two master-only covered-foot masks, with per-side offsets recorded. Soles end at y1564–1567 except the allowed tolerance y1563–1568; pair difference ≤2 px. Master anatomy above each collar and shoe shadows/material shading remain from the appropriate original pixels; the mask never erases trousers or socks. A few thin collar pixels in the diagnostic sock cases are unresolved; do not infer sock compatibility. The front pose cannot verify back-of-heel geometry, shoe size or real fit.

The original registered 61 part byte hashes and all 77 exact recipes match the v0.3 lock fixture, including the eight archived regression recipes. New shoe-neutral alternate track/nylon hem parts are appended to their existing art entries in the new **pack** version; old part bytes, historical operations and asset IDs are preserved. The old exact recipes still resolve the old parts. Do not mutate the existing imported v0.3 pack or its version-pinned looks.

## Artwork and identity

| Cell | Registered footwear | Contact family |
|---|---|---|
| F01 | Air Jordan 1 High-inspired black/white | high-top |
| F02 | Air Jordan 3-inspired white/grey/red | mid-top |
| F03 | Air Jordan 4-inspired white/red | mid-top |
| F04 | Air Jordan 11-inspired white/red | high-top |
| F05 | Prior Air Force 1 white | existing, unchanged |
| F06 | Nike Dunk Low-inspired gold/white | low-sneaker |
| F07 | New Balance 9060-inspired cream/grey | low-sneaker |
| F08 | adidas Samba OG-inspired white/black/gum | low-sneaker |
| F09 | Prior black polished penny loafer | existing, unchanged |
| F10 | Espresso chunky penny loafer | lug-dress |
| F11 | Black lug-sole Derby | lug-dress |
| F12 | Black cap-toe Oxford | low-dress |
| F13 | Maple suede Wallabee-style | low-moc |
| F14 | Espresso suede Chelsea boot | ankle-boot |
| F15 | Wheat six-inch Timberland-inspired boot | tall-boot |
| F16 | Taupe Boston-style clog | open-heel |

These illustrated models match the supplied board's visible front silhouettes, broad panel/material and sole character, *not* official packshot reproductions or verified exact colorways. Official model archive/product URLs in `footwear-spec.json` and manifest provenance are identity/shape references. Where a specific model edition or marking is uncertain, the asset is explicitly approximate. The three additional bottom references are B04 slim indigo denim, B14 heather grey elastic-cuff jogger and B15 loose black denim shorts. Their cloth is extracted independently of the body and native covered-body masks preserve exposed anatomy. They are reviewed with the original tee, not approved for tucked or belt variants.

## Contact algorithm and known limits

`footwear-contacts.cjs` is an isolated authoring/contact compiler, not an app resolver. The template table contains exact previously registered upper/bottom/sock recipes. Given a registered shoe family and template, it retains all unchanged recipe operations, substitutes only the left/right shoe layers and their specific master-only masks, and applies the appropriate alternate shoe-neutral hem when required. Existing garment silhouette and drape are not warped. For long/open hems, footwear is behind the hem. For short trouser hems, the original ankle or independent sock art is visible. For high-top/boot shafts, hem geometry must physically overlap the shoe opening; narrow pant legs intersecting a protruding shaft remain diagnostic. The boot-over-trouser and true tucked-into-boot states are not implemented. For shorts the exposed legs and ankle are original master pixels; no fake replacement body. The open-back clog is front-pose-only, with no inference about rear heel/footbed fit.

**Important observed defects and corrections:** S11's original drawn-in white sneaker strip and S10's white hem-edge remnant were exposed by dark boot swaps. New shoe-neutral fabric alternatives remove the stray shoe-colored slivers, retaining gathered elastic/actual drawcord loops or open hem and original stripe. Old source parts and recipes are not overwritten. F08 Samba barefoot ankle gap corrected by moving the covered-foot mask boundary below the actual collar; an exposed-sock sliver remains diagnostic. F13 sole was 5 px low; corrected by translation only. We deliberately retain diagnostic examples (e.g. some slim/cropped hems over bulky high-tops and tall boots, visible sock collar mismatch and open-heel sock geometry) rather than promote visually questionable states.

The review matrix is `evidence/footwear-v04-support.csv`. Its `reviewed` entries are exact recipes for owner review; `candidate` and `unsupported` entries must not be offered as supported mannequin art. For other combinations, use Layout fallback. All new garment selection is independent, not recommendation logic and not a claim that every reviewed geometric combination is stylish.

## Reproduce and inspect

From the isolated package directory, with Node, `@napi-rs/canvas` and Python Pillow installed:

```sh
node prepare.cjs
node qa.cjs
node footwear-qa.cjs
node footwear-diagnostics.cjs
python footwear-evidence.py
```

The QA runner batches 16 cases per process to bound native Canvas allocations; it still checks two identical renders per recipe. The initial unbatched enlarged run exceeded the environment's process memory; this was corrected by batching. Full native 205-case rendering/ownership/determinism, source/part/pose hash and origin checks passed; 8/8 golden legacy regression frames and 23 previous locality tests passed. The subsequent F13 5px translation correction re-ran all eight affected cases and final footwear QA. `footwear-qa.cjs` confirms all 61 prior part hashes, all 77 prior recipes, 14 sole alignments, 125 compiler/exact recipe checks, 125 shoe swap locality checks, 18 opposite-direction bottom swap locality checks and 29 explicit invalid family/template pairs. See [native regression log](evidence/qa-v04.log) and [contact QA log](evidence/footwear-qa-v04.log).

- [Native sneaker pair / collar inspection](evidence/footwear-v04-pairs-1.jpg) and [native formal, casual and boot pair inspection](evidence/footwear-v04-pairs-2.jpg)
- [390px sneaker outfits](evidence/footwear-v04-sneaker-outfits.jpg) / [390px dress, boot and clog outfits](evidence/footwear-v04-dress-outfits.jpg)
- [Independent silhouettes at 390px](evidence/footwear-v04-silhouettes.jpg)
- [Native dark surface contacts](evidence/footwear-v04-dark-native.jpg)
- [Observed before/after shoe-neutral hem repairs](evidence/footwear-v04-hem-corrections.jpg)
- [Exact compatibility review matrix](evidence/footwear-v04-support.csv)

Local Chromium is a wrapper without its executable (/usr/lib/chromium/chromium missing); no browser/device pass claimed. Physical iPhone, actual owner artwork/style acceptance, model edition/brand detailing and import through the other session's owner ledger remain unverified. Screenshots and JPGs are reproducible from actual independent layers, not generated whole-outfit composites. Do not confuse visual evidence with owner acceptance.

## Next work

Continue the 44 reference-only cells: 13 bottoms, 15 tops, 16 layering/outerwear. Prioritize B13 straight open-hem sweats, B09/B10 tailoring and visible loops/side-adjusters, B16 tailored shorts; T02/T12/T13 untucked and tucked waist contacts; then distinct knits, collar openings, rear/front sleeve and open-jacket contacts. Recheck new contact geometry, not only mechanical test results. Material-aware recoloring follows the validated base compatibility of the actual model panels and textiles; no global tint, no untested colorways or artist-supposed fit. App import, owner decision ledger, selection/recommendations and eventual release remain with the app session.
