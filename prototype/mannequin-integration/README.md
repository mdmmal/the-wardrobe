# Mannequin integration — art pack 0.2.0

**Dedicated art branch; not a deployed app.** This pack contains native transparent garments, scoped contact masks, independent case compositing and visual QA against the immutable pilot-front-a-v3 pose (992×1585). It does not change the active app or original six assets. The five main reference boards remain read-only.

## Handoff status

- Original six: exported as separate versioned pieces, including separated screen-left/right shoes. Eight historical complete cases reproduced; no visual approval claimed for the old cap, cuffs or collar.
- First checkpoint: five **new** board cells prepared, explicitly reviewed on desktop: S07 high-rise navy pleated cuffed trousers; S10 black/ivory straight open-hem tricot track pants; S13 brown leather/brass belt; F09 classic black polished penny loafer; F05 white Air Force 1 '07 Low illustrated approximation. The old ecru tee has a separate full-tuck S07 presentation derivative. A tucked under-jacket variant preserves the legacy jacket contact. No ownership assertions.
- Second checkpoint: eight further board cells prepared (S01, S02, S05, S06, S09, S12, S15 and T01), bringing coverage to **13 of 84** reviewed asset designs. The six archived pieces are separate and not counted. 19 assets, 41 native cropped parts, 55 explicit registered cases (8 legacy candidates, 35 desktop-reviewed new cases and 12 additional candidate cases). 71 cells remain reference-only. These are not measured fit, arbitrary colorways or release signoff. No iPhone test performed.
- Before app import, owner approval and real device checks remain outstanding. A future renderer must refuse case records absent from the manifest and fall back to Layout, including unsupported belt/tuck/hem combinations.

## Reproduce

Run from repository root with Node.js and the repository's `@napi-rs/canvas` dependency (install via root package.json); Python Pillow is required only for evidence boards.

```sh
node prototype/mannequin-integration/prepare.cjs
node prototype/mannequin-integration/baseline.cjs
node prototype/mannequin-integration/qa.cjs
python3 prototype/mannequin-integration/evidence.py
# Isolated local visual review (not the active app):
python3 -m http.server 8000
# Open http://localhost:8000/prototype/mannequin-integration/preview.html
# Optional actual Chromium check, with Playwright and installed Chromium:
# CHROME_PATH=/path/to/chromium node prototype/mannequin-integration/browser-qa.cjs
# One specific exact case:
node prototype/mannequin-integration/render.cjs s07-belt-overshirt-f09-black-penny
```

The raw worn derivative PNGs in `sources/` are archived authoring references (not runtime or whole-outfit replacements). Prepared PNGs in `assets/` are real independent pieces, cropped to nonzero alpha with exact native origins. All source, part and master SHA-256s are validated. The scripts reconstruct the same extract geometry and order from the archived source pixels; generative source creation itself is not deterministic. Do not edit the archived original or generated sources, create a new version instead.

## Export contract

`manifest.json`:
- `exportVersion`, `pose.id`, `pose.canvas`, `pose.path`, `pose.sha256` lock master.
- `assets`: stable slug, reference cell or null for legacy, version, category/role/subtype, cut/material/palette, part IDs, source path and hash, source prompt synopsis, status and reason. The tee's `presentationVariants` and `presentationProvenance` are not separate inventory objects.
- `parts`: PNG path, hash, native x/y/width/height, owner asset ID, purpose, operation, optional applicable asset/presentation IDs and per-shoe native offset. x/y are **screen relative**. Never scale or mirror a whole pair to fit.
- `cases`: exact asset IDs + version and outfit presentation, ordered ops, reviewed/candidate status. `masterMasked` creates a transient separate master buffer and applies the listed `mask` or `masks` to **master only**; draw that after rear fabric. Other explicit `destination-out` operations are intentionally narrow underlayer masks; draw only in the listed case. `source-over` draws at native origin. Do not treat asset parts array as an unconditional draw stack (it includes alternate/mask pieces).
- `coverage`: each of T01–T16, L01–L16, B01–B16, F01–F16, S01–S20 independently tracked, with actual board label, manifest, source art, row and column from `reference-catalog.json`. Existing six are not double-counted. `reviewed` means internal desktop art review only; `legacy-candidate` means reproducible historical visual candidate. The app must maintain its own approval/mapping gate.
- `reviews.json`: explicit review decisions; preparation refuses unknown review IDs.

## Audit and visual findings

Original v0.9 is worn-source raster extraction and per-shoe native translation, not a cloth simulation. Its realism comes from raster fabric seams, directional shading and depth. The build-time app preparation makes combined masked-body pieces and two generic single-pair shoe canvases, with eight fixed keys; that is unsuitable as a general asset pack. We preserve original rendering mechanics in the regression cases while separating the master, masks and individual shoes. Original neutral tank and shorts are baked into the master, so a shorter/tucked top can expose them. Legacy under-shirt/jacket masks are scoped to that exact tee and overshirt. Do not inherit them for unrelated collar, sleeve or waist geometry. Previous source alpha has tiny far-field nonzero fringes; legacy regression retains original art rather than pretending that all historical assets are clean. Original shoes rely on trousers to hide ankle openings; the new shoes were generated on bare master feet, extracted individually and tested with specific long hems only.

### Changes shown by actual composited art

1. S07 full tuck blends the original neckline/shoulders and sleeve into genuine new bloused lower torso; no universal straight crop. Trousers have an independent visible curved waistband, double pleats and turn-up cuffs. The first composite exposed gray baked tank edges around the narrow waist; the first overly broad mask clipped a forearm and was rejected. The final master-only two-wedge path follows base clothing away from arms. See `waist-correction.jpg`. Untucked tee retains original hem and hides the waistband.
2. S10 open hems and tricot material retain stripe and soft break, independently swapped against original denim. No elastic tuck: the source waistband is partially hidden by tee and is not sufficient for exposed-waist support. Track pants with loafer is a geometry stress case, **not** a recommendation.
3. S13 leather and brass buckle are extracted separately from worn source. Existing front-loop fabric from the unbelted S07 source draws above it. Original trouser loops and button remain when removed. The belt has no fake loops or other garments. Open legacy jacket visually occludes the sides of the belt. Belt only with S07 full tuck; no side-adjuster/drawstring/beltless unsupported waist.
4. F09 black penny differs from the old espresso lug-sole loafer in leather, sole and toe. F05 is a recognizable white leather AF1-shaped approximation, checked against target CW2288-111 manufacturer description and retailer product-view references (seams, toe perforations, cupsole/laces); not guaranteed edition-perfect. AF1 worn source needed +6 px y for both feet to avoid original toe protrusion; no global transform. Two individual shoe pieces for every pair. Uncovered ankle and high shaft/sock combinations not supported.

5. S02 poplin shirt and S15 tie are independent PNG pieces; S05 V-neck and S06 closed cardigan appear above original S02 collar/cuffs and optionally the same tie. A separate, explicitly scoped S02 collar/cuff fragment exists for each knit, rather than baking a shirt into either sweater. Initial master shoulder leakage and inner sleeve overlaps were corrected with local master-only masks; evidence includes a regression reproduction with the shirt mask removed. Shirt is full-tuck only for the reviewed high-rise waist.
6. S01 linen and S09 taupe side-adjuster trousers were sourced together but independently traced: each can swap against the S02 and S07 pieces at the same registered waist. The side-adjuster trousers require no belt; no belt-loop material is fabricated.
7. T01 has a different long hem, drop shoulder, sleeve flare and rear sleeve rim from the ecru tee; the initial pose exposed uncovered shoulder slivers, corrected with a T01-only mask. No clipping of the original visible hands. S12 has actual ribbed elastic and hanging drawstrings, and longer wide hems independently layered above two shoe models. The first hem path retained thin source ankle-colored pixels; the final path was adjusted to trace above the source feet. Full-tuck is supported only for the exact legacy tee presentation and S12 rise; the clean tee drape is locally extended below the registered elastic after removing original navy waistband pixels; the fleece upper edge is retraced below its source tank. This is a geometry stress case, not a recommendation.
8. `preview.html` is an isolated browser review surface that loads/hash-checks cropped parts and composes on canvas. It lists exact cases, switches light/dark, and supports native 1:1 inspection. It does not touch app functionality or invent inventory semantics. Both the harness inline script and browser QA script passed Node syntax checks. Chromium launch was attempted but this executor has a shell wrapper without the Chromium executable; no browser pass or actual device validation is claimed. See browser results.

### Evidence

- [Eight historical frames, 390px](evidence/baseline-phone.jpg)
- [Tuck/untuck and pants swaps](evidence/priority-phone.jpg)
- [Footwear and belt swaps](evidence/shoe-belt-phone.jpg)
- [Same trousers with independent shoes or tee state](evidence/shoe-swap-phone.jpg)
- [Waist leak before and after](evidence/waist-correction.jpg)
- [Native waist, buckle, loops and open jacket](evidence/waist-contacts-native.jpg)
- [Native shoe and hem crop](evidence/shoe-contacts-native.jpg)
- [Dark backdrop](evidence/dark-phone.jpg) and [native shoe crops on dark](evidence/shoe-dark-native.jpg)
- [Dress shirt / tie / knit swaps, phone width](evidence/collar-knit-phone.jpg)
- [Native collar, knit and wrist contacts](evidence/collar-knit-native.jpg)
- [Linen, tailoring, oversized tee and fleece, phone width](evidence/silhouettes-phone.jpg)
- [New silhouettes on dark](evidence/silhouettes-dark-phone.jpg)
- [Native tailored waistband](evidence/silhouettes-waist-native.jpg) and [hem contacts](evidence/silhouettes-hems-native.jpg)
- [Casual swaps](evidence/casual-swaps-phone.jpg) and [elastic waist reveal](evidence/elastic-waist-native.jpg)
- [Shoulder contact before and after](evidence/shoulder-corrections.jpg)
- [Automated QA output](evidence/test-results.txt) and [browser check limitation](evidence/browser-results.txt)

All previews derive from the actual ordered PNG parts and original master, not raw generated outfits. Individual full-resolution case PNGs are reproducibly generated by QA and are intentionally not committed as runtime assets. Phone-width raster evidence is not a browser/iPhone test. Test verifies all part dimensions, hash and transparency, mask ownership, stable case references, 84 coverage keys, deterministic native output, exact original regression tolerance, and visible-swap locality. Original master hash unchanged. No claim that a pixel test alone constitutes visual acceptance.

## Next art work / explicit not covered

S08 straight trousers, S16 socks and more named shoe models; additional tuck states for S01 and S02 require new worn/contact geometry; then reference-cell queue in the five boards, with useful actual owner clothes prioritized. Do not infer any unsupported geometry. T04 cropped/low-neck and shorts can reveal baked-in base clothes and require a separate compatible mask or rejection; no fake skin. F01/F02/F03/F04 high/low shoe model identity and heel/cuff interaction must be independently reviewed. S17–20 eyewear, watch and tote require actual attachment positions and occlusion. No arbitrary free transforms or colorway engineering in this checkpoint.

App-side request: keep this pack isolated, use explicit case matching and resolve versioned per-case ops, including master-only masks, rear/front layering, per-shoe identity and belt loop contact. Retain old eight fallbacks and actual owned photos. Do not accept 'reviewed' as automatically owner-approved. Import only after coordination.
