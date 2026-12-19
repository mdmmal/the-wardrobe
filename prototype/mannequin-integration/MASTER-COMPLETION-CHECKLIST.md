# Mannequin integration — master production checklist

Baseline: 2026-12-18, art commit `b7595cd509e5a9b37407e7cd56024cc0988b3bd2`. Read `docs/33-mannequin-integration-handoff.md` first. Art branch owns only `prototype/mannequin-integration/`. This is the work breakdown and acceptance ledger, not an app release plan or evidence that unchecked work is complete.

## Current inventory status (art-pack-0.6.0)

[Tops checkpoint](TOPS-CHECKPOINT-v06.md) and [exact top cases](evidence/tops-v06-support.csv). 57/84 reviewed, 2 diagnostic, 25 reference-only; 65 assets, 169 parts, 335 recipes, of which 191 reviewed, 136 candidate and eight historical. Owner and iPhone not verified.

### Expanded scope progress (owner request, 2026-12-19)

**Base artwork:** 57/84 internally reviewed (67.9%); 27 remain (2 diagnostic, 25 reference-only). **Colorway validation:** 0/90 target assets (84 references plus six legacy). **Entire expanded art job:** approximately 47% under the explicitly proposed weighted milestone index in [COLORWAY-PRODUCTION-PLAN.md](COLORWAY-PRODUCTION-PLAN.md), not a measured work-hour estimate. The score comprises 10/10 foundation, 30.54/45 base artwork, 6/15 contact/presentation, 0/20 colorways, 0/10 final acceptance/handoff. No full release approval.

### Historical v0.5.0

[Bottoms checkpoint](BOTTOMS-CHECKPOINT-v05.md) and [exact new case matrix](evidence/bottoms-v05-support.csv). 53/84 reviewed, 31 reference-only; 59 assets, 153 parts, 311 cases; 174 internally reviewed, 129 diagnostics and eight historical cases. Owner approval and physical iPhone not yet verified.

### Historical v0.4.0

[Footwear checkpoint report](FOOTWEAR-CHECKPOINT-v04.md) and [exact contact matrix](evidence/footwear-v04-support.csv). 40/84 reviewed, 44 reference-only; 46 assets, 126 parts, 205 cases; 152 internally reviewed (not owner approved), 45 candidates and eight legacy candidates. The baseline counts farther below are retained for the v0.3 audit trail.

## 1. Progress and definition of done

- [x] Read the original renderer/asset contract, audit the original six assets and reproduce the eight historical frames.
- [x] Preserve the immutable original mannequin and its 992 × 1585 coordinates (SHA-256 `1d3609601e89b09620f080538a7c23d2313c6a709f577f74f49078a5033659e9`).
- [x] Establish isolated independent RGBA compositing, source/provenance, explicit case operations, evidence and native QA.
- [x] Prepare 23/84 board designs with at least one internally reviewed exact composition each; 20/20 supplemental cells are included.
- [x] Prepare and review 17 additional designs (14 footwear, B04/B14/B15).
- [x] Prepare and internally review the remaining 13 Sheet 03 bottoms.
- [x] Prepare and review four additional Sheet 01 tops; two additional registered tops remain diagnostic.
- [ ] Prepare and internally review the remaining 27/84 designs (11 tops, 16 knitwear/outerwear).
- [ ] Generalize the recurring contact/presentation rules and validate them without relying on whole outfit images.
- [ ] Review the 18 candidate compositions, the eight legacy states against visual quality (not merely mechanical equality), and expand representative coverage.
- [ ] Produce material-aware recolor masks after native base art and fit are established; coordinate the import contract with app session.
- [ ] Pass visual acceptance, browser/mobile verification, owner review and art-pack handoff.

Baseline counts: 29 assets (23 board designs + original six), 61 parts, 77 exact cases (51 internally reviewed, 18 candidates, eight historical cases mechanically reproduced). A checked board cell means prepared and internally reviewed in one or more stated cases; it does not mean universally supported, owner-approved, or shipped. Track status per asset AND per contact family. Keep original references immutable and do not count source images as prepared garments.

## 2. Complete the production inventory

### Footwear — 16/16 prepared + internally reviewed

- [x] F01 — Air Jordan 1 High (exact reviewed cases only; illustrated approximation where named)
- [x] F02 — Air Jordan 3 (exact reviewed cases only; illustrated approximation where named)
- [x] F03 — Air Jordan 4 (exact reviewed cases only; illustrated approximation where named)
- [x] F04 — Air Jordan 11 (exact reviewed cases only; illustrated approximation where named)
- [x] F05 — Nike Air Force 1 Low (exact reviewed cases only)
- [x] F06 — Nike Dunk Low (exact reviewed cases only; illustrated approximation where named)
- [x] F07 — New Balance 9060 (exact reviewed cases only; illustrated approximation where named)
- [x] F08 — adidas Samba (exact reviewed cases only; illustrated approximation where named)
- [x] F09 — Black polished penny loafer (exact reviewed cases only)
- [x] F10 — Espresso chunky penny loafer (exact reviewed cases only; illustrated approximation where named)
- [x] F11 — Black lug-sole derby (exact reviewed cases only; illustrated approximation where named)
- [x] F12 — Black cap-toe Oxford (exact reviewed cases only; illustrated approximation where named)
- [x] F13 — Maple suede Clarks Wallabee-style (exact reviewed cases only; illustrated approximation where named)
- [x] F14 — Dark brown suede Chelsea boot (exact reviewed cases only; illustrated approximation where named)
- [x] F15 — Wheat Timberland 6-inch boot (exact reviewed cases only; illustrated approximation where named)
- [x] F16 — Taupe Boston-style suede clog (exact reviewed cases only; illustrated approximation where named)

### Bottoms — 16/16 prepared + internally reviewed

- [x] B01 — medium washed blue straight jeans (exact reviewed cases only)
- [x] B02 — light washed blue wide jeans (exact reviewed cases only)
- [x] B03 — black clean relaxed jeans (exact reviewed cases only)
- [x] B04 — dark indigo slim straight jeans (exact reviewed cases only)
- [x] B05 — faded blue baggy jeans (exact reviewed cases only)
- [x] B06 — espresso carpenter pants (exact reviewed cases only)
- [x] B07 — olive relaxed cargo trousers (exact reviewed cases only)
- [x] B08 — stone wide utility cargo (exact reviewed cases only)
- [x] B09 — charcoal pleated wide trousers (exact reviewed cases only)
- [x] B10 — cream relaxed tailored trousers (exact reviewed cases only)
- [x] B11 — navy straight chino (exact reviewed cases only)
- [x] B12 — brown loose corduroy pants (exact reviewed cases only)
- [x] B13 — black straight sweatpants (exact reviewed cases only)
- [x] B14 — heather grey relaxed cuffed joggers (exact reviewed cases only)
- [x] B15 — washed black loose denim shorts (exact reviewed cases only)
- [x] B16 — khaki tailored knee-length shorts (exact reviewed cases only)

### Tops — 5/16 prepared + internally reviewed

- [x] T01 — washed black oversized tee, long loose sleeves (exact reviewed cases only)
- [x] T02 — white regular crewneck tee (v0.6 exact reviewed cases)
- [ ] T03 — charcoal cropped boxy tee
- [ ] T04 — espresso ribbed tank
- [ ] T05 — ecru long-sleeve heavyweight tee
- [ ] T06 — muted burgundy original graphic tee, abstract print without words
- [ ] T07 — navy striped Breton tee (registered candidate; neckline contact unresolved)
- [ ] T08 — olive thermal henley
- [x] T09 — cream short-sleeve knit polo (v0.6 exact reviewed cases)
- [ ] T10 — black pique polo
- [ ] T11 — navy/cream striped rugby shirt
- [x] T12 — sky-blue Oxford button-down (v0.6 exact reviewed cases)
- [x] T13 — crisp white relaxed poplin shirt (v0.6 exact reviewed cases)
- [ ] T14 — brown camp-collar short-sleeve shirt (registered candidate; neckline contact unresolved)
- [ ] T15 — stone linen short-sleeve button shirt
- [ ] T16 — washed black denim button-up shirt

### Layering / outerwear — 0/16 prepared + internally reviewed

- [ ] L01 — navy regular crew sweatshirt
- [ ] L02 — oatmeal cable-knit crew sweater
- [ ] L03 — charcoal oversized hoodie
- [ ] L04 — washed black zip hoodie, open
- [ ] L05 — brown waffle-knit crew
- [ ] L06 — cream knit vest
- [ ] L07 — navy open knit cardigan
- [ ] L08 — forest quarter-zip knit
- [ ] L09 — washed black relaxed denim trucker, open
- [ ] L10 — tobacco canvas work jacket, open
- [ ] L11 — navy bomber jacket, open
- [ ] L12 — brown suede jacket, open
- [ ] L13 — black leather racer jacket, open
- [ ] L14 — olive field jacket, open
- [ ] L15 — stone lightweight cropped Harrington, open
- [ ] L16 — charcoal wool overcoat, open

### Supplemental styles and accessories — 20/20 prepared + internally reviewed

- [x] S01 — long sleeve natural linen shirt (exact reviewed cases only)
- [x] S02 — structured white dress shirt (exact reviewed cases only)
- [x] S03 — espresso fine-knit long sleeve polo (exact reviewed cases only)
- [x] S04 — mustard fine-knit Henley (exact reviewed cases only)
- [x] S05 — forest V-neck sweater (exact reviewed cases only)
- [x] S06 — burgundy closed V-neck cardigan (exact reviewed cases only)
- [x] S07 — navy high-rise double-pleated cuffed trousers with loops (exact reviewed cases only)
- [x] S08 — charcoal straight flat-front dress trousers with loops (exact reviewed cases only)
- [x] S09 — taupe high-rise pleated side-adjuster trousers without loops (exact reviewed cases only)
- [x] S10 — black straight-leg striped tricot track pants, open hem (exact reviewed cases only)
- [x] S11 — olive relaxed nylon track pants, adjustable ankle (exact reviewed cases only)
- [x] S12 — grey wide open-hem fleece sweatpants, visible drawstring (exact reviewed cases only)
- [x] S13 — brown regular-width leather belt, brass buckle (exact reviewed cases only)
- [x] S14 — narrow black dress belt, silver buckle (exact reviewed cases only)
- [x] S15 — black tie (exact reviewed cases only)
- [x] S16 — ivory ribbed crew socks (exact reviewed cases only)
- [x] S17 — tortoiseshell optical frame (exact reviewed cases only)
- [x] S18 — black rectangular sunglasses (exact reviewed cases only)
- [x] S19 — rectangular gold watch, brown strap (exact reviewed cases only)
- [x] S20 — black leather shoulder tote (exact reviewed cases only)

## 3. Immediate milestone: footwear + trouser contact

- [x] Establish the footwear landmarks for both feet independently: heel, toe, ankle opening, shaft and sole/ground level. Preserve original stance and anatomy.
- [x] Prepare F01–F04, F06–F08 sneakers, using exact model references where available; verify recognizable panels, lacing, shape, sole and model features; label approximation / uncertain edition.
- [x] Prepare F10–F16 formal, suede, boot and clog models; preserve heel, opening, shaft and silhouette.
- [x] Extract and register distinct left/right transparent layers, local master-only masks and source origins.
- [ ] Resolve residual source collar/ankle pixels and fit in diagnostic sock states; do not promote those combinations before inspection.
- [x] Classify footwear by low/high/boot/open/other coverage and trousers by native hem shape, width, length and break.
- [x] Implement art-side, reusable contact operations for ordinary low shoes, uncuffed hems, cuffs, wide breaks, gathered hems/drawcords, high-top/boot shaft coverage, cropped trousers and socks/ankles. Use pose-specific masks or genuinely distinct art variants where needed; never distort the body or shoe to force a fit.
- [x] Test independent shoe swaps while keeping trousers fixed and trouser swaps while keeping shoes fixed; verify ankle openings, hems, toe coverage, sole alignment, contact shadows, and left/right depth.
- [x] Test combinations for each supported contact family: straight, cuffed, wide, tapered/gathered, cropped and shorts; runner, sneaker, formal, boot and open heel. Develop socks/no-sock variants where visible; mark unsupported cases with explicit fallback.
- [x] Show at native 1:1 and approximately 390px on light and dark backgrounds. Compare the original six assets and existing 23 reviewed designs; no regression.
- [x] Promote each individual footwear asset only after recognition, fit, source integrity, swaps and visual QA pass.

Residual footwear conditions: high/top boot + narrow hem/tucked shaft and some sock contact states still diagnostic; rear open-heel visibility not verifiable from the single front pose. Real iPhone and owner artwork acceptance outstanding.

## 4. Reusable composition rules (isolated art renderer)

Rules should compose registered parts from selected asset IDs and their versions; never choose a flattened outfit illustration. Keep explicit compatible case records as reproducible goldens; prove reusable composition rules beyond these cases, document unsupported combinations, and coordinate any export/schema changes before main import. Do not enumerate an entire Cartesian product or imply blanket compatibility.

- [ ] Define native anchors/contact metadata and applicable masks per asset or geometry family, with stable versions, placement bounds and known/unknown cut/material.
- [ ] Define ordered layering (back/behind-body elements, master, socks/shoes/hem, torso and sleeves, outerwear, collar details, accessories etc., as required by actual geometry).
- [ ] Implement reliable waist/hem contacts, full tuck vs untucked only where independently prepared and tested, natural blousing and visible clean waistband. Test different rises and lengths, plus belt/no belt.
- [ ] Render actual loops above belt; prevent belts on loopless/elastic-only waists unless a supported physical design exists; independently verify buckle and narrow/wide belt fit, accessories and trouser swaps.
- [ ] Implement shirt / knit / jacket collars, open vs closed layers, collar-over/under states, independent tie visibility. Avoid doubled collars, fake layers or clipped neckline.
- [ ] Handle rear/front sleeves and arm/hand occlusion: short/long, regular/oversize, sleeve length and cuffs. Keep anatomy original; protect master regions when exposed.
- [ ] Handle watches below/above sleeves, eyewear in front of face but compatible behind hat where applicable, cap fit, tote strap crossing an appropriate shirt/jacket and panel occlusion by arm. Verify optional removal and no hidden other garment pixels.
- [ ] Handle shorts, cropped tops, tank tops, open jacket and wider necklines without baked base clothing leaking, fake skin or body distortion. If master geometry cannot support a legitimate reveal, reject and document blocker rather than repainting it.
- [ ] Support dark/light surfaces and transparent alpha; masks have explicit owner/contact/applicability and do not erase unrelated anatomy or garments.
- [ ] Provide deterministic supported-case selection or fallback reason for incompatible/unreviewed geometry; keep styling recommendation logic separate (app-session responsibility).
- [ ] Maintain existing eight frames and six mappings; validate new cases/variants against benchmarks and preserve original evidence.

## 5. Individual asset acceptance gate — repeat for every cell

- [ ] Match the specific reference design (cut, silhouette, materials, seams, hems, distinctive features); use a worn derivative only when needed, not a newly generated full outfit as runtime art.
- [ ] Extract independent native RGBA pixels, tight crop with exact x/y, no unrelated clothing or body baked in. Separate paired or front/rear parts as appropriate.
- [ ] Inspect alpha edges and contact shadows; no halos, gaps, disconnected rim, fake loops, skin leaks, floating garment or arbitrary global stretch.
- [ ] Record stable slug + cell ID, role/category/subtype, cut/material, intended palette, exact origin/dimensions, relative part paths, SHA-256, version, operations and provenance.
- [ ] Supply each physically appropriate presentation as independently prepared parts and/or scoped rules; unsupported states explicitly listed with reason.
- [ ] Show exact reproducible composition with at least one independent swap relative to a known compatible case. For novel contacts, test representative swaps across different neighboring geometry families.
- [ ] Inspect full image and relevant crops at native resolution and phone width, including dark backdrop; compare visually against original quality. Fix defects before moving from candidate to reviewed.
- [ ] Commit source references/provenance, actual independent art, reproducible test and evidence; update manifest/coverage, candidate/reviewed/rejected status and limitations.

## 6. Material-aware colorway preparation (mandatory, after useful base fit)

See the detailed [colorway production plan](COLORWAY-PRODUCTION-PLAN.md) for all clothing, footwear, accessory regions, proof sequence, acceptance tests and ownership. No validated new colorway pipeline yet.

- [ ] Prepare versioned native, non-destructive color masks for 84 reference designs and six legacy equivalents, separating main cloth, contrasting patterns, ribbing, trim, stitches, hardware, graphics and model-specific shoe panel regions.
- [ ] Preserve fabric detail, realistic shading, folds, material-specific specular response, seams and contact shadows; validate light-to-dark and dark-to-light, neutral/saturated and multicolor cases. Preserve original geometry, alpha and immutable pixels at reset.
- [ ] Validate all 16 footwear reference pairs plus legacy runner/loafer, with linked semantic left/right colors and independently fitted masks for upper panels, tongue, laces, lining, brand marks where applicable, midsoles/outsoles and hardware. Verify genuine named colorway references/edition or label custom/approximation.
- [ ] Validate accessories: belt strap, buckle/metal/loops; tie and sock patterns; eyewear frame/lens tint/hardware; watch strap, case/dial/metal; tote panel/strap/lining/hardware; original cap crown/brim/marks. Preserve materials and contacts; protected regions default locked.
- [ ] Produce representative proof then expand to full per-asset validated coverage ledger; track candidate/unsupported masks, color-shift limits and reasons rather than implying blanket accuracy.
- [ ] Provide preset colorways, independent custom color regions, visually editable swatches and reset in isolated proof; photo-assisted suggestions with manual confirmation and lighting/edition uncertainty. Keep actual mapped wardrobe colors and hypothetical edits distinct.
- [ ] Provide the versioned colorway export/import contract, validated evidence, app-session request for production UI/photo intake/persistence/offline/history, supported material and colorway constraints. Do not edit main or active app.

## 7. QA and evidence gates

- [x] Existing native deterministic renderer and SHA/dimensions/ownership/alpha tests, eight historical regression renders and independent swap locality tests established.
- [ ] Extend automated tests to every new part, asset, case and rule (including alternate levels, invalid operations and unsupported states).
- [ ] Exercise representative contact-family matrix plus high-risk cross-combinations; test reversible swaps and randomized valid selections. Record which are mechanically tested vs visually inspected.
- [ ] Inspect native 1:1, realistic phone scale, light/dark, regional before/after crops. Confirm no artifact outside intended swap region and no regressions.
- [ ] Produce evidence index, failures and rejected/blocked cases; preserve source/benchmark images and reproducibility instructions.
- [ ] Verify actual browser rendering and interaction (including loading assets/manifest, selection, swapping, zoom, alpha and sizing). Prior attempt was blocked by missing Chromium executable; do not call it passed.
- [ ] Coordinate actual iPhone verification with owner/development session; desktop phone-width evidence is not physical device testing.
- [ ] Verify pack size/decode/cache guidance for many real assets; supply app-side constraints and fallback behavior without editing deployed app.
- [ ] Owner accepts visual results and documented limitations, or returns specific corrections to checklist.

## 8. Final art handoff

- [ ] 84/84 board cells have independent, correctly registered reviewed artwork; original six preserved separately.
- [ ] Supported combinations are composed from independent parts and reusable, scoped contact rules, with validated golden cases and honest unsupported/missing states. No manually retouched flattened runtime outfits.
- [ ] All selected garments remain represented; no silent substitute garment. Source references, native geometry, quality and reproducibility are documented.
- [ ] Deliver versioned manifest/schema, relative asset paths/hashes, source provenance, placement/mask metadata, rules/operation examples, validated material-region colorway masks/presets and colorway contract, compatibility/evidence matrix and fallback contract. Explicitly track all 90 target assets and preserve original source bytes and historical palettes.
- [ ] Deliver tests, commands, native/phone comparison evidence, QA report, coverage ledger and remaining limitations.
- [ ] Verify remote branch commit and changes limited to the art directory; deliver exact commit/branch to development session. Coordinate import changes and device acceptance. No direct main merge, deployment or active-app changes by this session.

## Excluded from art-session responsibility

Inventory/owned-item mapping, intake, recommendation and shopping logic, persistence, UI controls, release integration/deployment and schema migration belong to the original development session. The art session supplies technical visual contract and evidence to unblock that work. Real body fit prediction and runtime generative AI are not part of this project.

Update this ledger on each coherent commit; keep checked boxes honest. A prepared asset can still require new contact variants when adjacent styles expand.
