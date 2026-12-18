# 13 — Outfit composition and footwear swap, v0.7
Recorded 2026-12-17. This addendum supersedes v0.6's pending status for the specific visual proof below. All other product requirements, styling and shopping requirements remain unchanged. No production deployment or external repository commit. This is an archived project checkpoint.

## Outcome
Two complete illustrated looks rendered from the original approved Pose A master, three independently selectable garment categories; no regenerated body is ever used in the runtime. Primary outfit: existing ecru tee + washed charcoal relaxed-straight jeans + cream/gray retro sneakers. Alternate: same two garments + espresso penny loafers. These are artistic generic samples, not verified closet possessions, product listings, real fit predictions or owner-endorsed purchases. The choice of denim and both shoe examples was made by the assistant to test compatibility and fashion range, not a new locked style direction.

The two looks were visually inspected in light and dark renderings, including waist/hands and ankle contacts at native-pixel scale. New outfit approval is pending the owner's review. Browser and iPhone execution remain unverified, so Gate A stays open.

## Captured evidence and reproduction
All new files under `prototype/outfit-v07/`. The old v0.5 isolated tee viewer and v0.2 UX pilot are retained as historical proofs. This new offline single HTML viewer embeds the actual art, uses identical core logic with the Node replay and requires no network. Open `Wardrobe-Outfit-Swap-Pilot.html` in a modern browser (download first). Choose shoes, enable/disable top & denim, change contrast, inspect sleeve/waist/feet or clear the outfit. When only some components are present, label diagnostic; the modesty base is inherent art, not an owned garment. No real inventory, persistence, fashion matching, shopping integration or production fallback UI implemented here.

* `manifest.json` — canonical for this pilot, exact source file checksums, canvas, alpha bounds, per-foot offsets, render crop bounds, active tee mask, reviewed complete states. It is relative to the sibling assets folder. `spec/renderer-assets-v07.json` is a reference copy. Existing v0.6 manifest remains historical.
* `assets/` — unchanged master and tee, 3 dressed references and 3 independent transparent extracted garment PNGs. Raw images preserved. The additional raw full figures are synthetic references, never drawn at runtime. No original personal body photos included.
* `render.js` — shared browser/Node pure Canvas compositing function.
* `test.cjs` — actual runtime-core tests and full-size PNG generation; run from this folder with Node and `@napi-rs/canvas` available. `node test.cjs`; `node evidence.cjs` creates review boards.
* `build_viewer.py` and `viewer-template.html` — embed five PNGs, exact config and shared JS via Python standard library; `python3 build_viewer.py` yields the standalone HTML. Browser JavaScript syntax checked with Node; Chromium launcher installed but actual browser binary not present, also no Playwright browser installed.
* `qa/test-results.txt` — observed passes; `qa/Wardrobe-Outfit-Swap-Comparison.png` — mixed rendered outcomes and contact closeups; `qa/registration-before-after.png` — uncalibrated and calibrated placement; full-light/dark and full-loafers-light/dark for exact inspection, other state diagnostics. No materialized live browser screenshots.

## Production experiment ledger (actual)
| Asset | Worn-reference gen | Extraction gen | Native source canvas | Calibrated placement | Runtime handling |
|---|---:|---:|---|---|---|
| Existing ecru tee | prior v0.4 | prior v0.4 | 992×1585 | identity | same approved rear sleeve / shoulder mask as v0.5 |
| Washed dark relaxed-straight denim | 1 | 1 | 1008×1560 | identity x=0 y=0, no resizing | crop from source x309..676, y694..1505; no extra masking; drawn above shoes |
| Cream/gray retro runners | 1 | 1 | 1008×1560 | screen-left +0,+15; screen-right −8,+22 | crop x295..702 y1400..1559; split x496; shoe under denim |
| Espresso lug-sole penny loafer | 1 | 1 | 992×1585 extract; 992×1586 worn | screen-left 0,0; screen-right −6,+3 | crop x291..697 y1428..1578; split x496; shoe under denim |

Six new generation calls, two per new asset. No regeneration needed after extraction in this small trial; manual calibration and inspection still necessary. No measured hands-on preparation timing: session timing does not isolate prep versus generation, rendering, packaging and review, so not enough throughput evidence for bulk production. Keep explicit per-asset effort logs in the next experiment. Raw alpha bounds at threshold 8 and nonzero recorded in manifest. Source pixels never resampled, overwritten, or body painted over. Coordinates are source/target native pixels, screen-relative, not physical dimensions or garment sizing.

### Why the first visible failures happened
1. The generator returned different source canvas sizes even with pose consistency requested. Simply stretching every image to fit 992×1585 is wrong. Denim aligned at native registration despite differing dimensions; shoes did not align at identity.
2. Uncalibrated retro sneakers left exposed original toes. Moving pair down 15 pixels fixed much but still left original right foot showing through on the inner side of the sole. Separate foot offsets corrected it. The right loafer likewise required a local offset. This is a registration issue, not reason to erase anatomical feet globally. No new body masking used for footwear.
3. Draw shoes before denim; if drawn afterward, shoe top can cover fabric that should cover it. The approved tee sits over jeans waistband because this is an untucked version. Neither input implies generic z-order for tucked garments, cropped trousers, boots, or all fits.
4. Alpha threshold-8 bounds looked good, but very faint stray pixels existed far outside expected garment regions. Initial exact pixel test found differences at y214 when switching shoes. This failed the local-swap assertion. New denim and shoe assets use reviewed rectangular source windows with margin, not destructive alpha filtering or stretching. All alpha >=8 bounds lie inside windows. This restricted the resulting shoe-change region to y1426..1573. The owner-approved existing tee pipeline is unchanged, including any low-alpha source fringe. Base itself also has faint pixels outside threshold-8 body bounds. A threshold or SVG mask is not automatically a proof of fit.
5. Bare-ankle contact is not owner approved; heel collar shape can look imperfect when worn without pants. The rendered shoe-only states are diagnostic rather than advertised complete looks. In the current full scenes, jeans conceal rear collar contact. Future shorts/loafers/socks require separate review of front/rear shoe openings and sock/ankle overlap. No automatic generic base erase.

### Current rendering sequence
```
tee rear sleeve (if selected)
immutable master (temporary shoulder hide only when tee is selected)
independent chosen shoe pair (crop and separate per-foot native translations)
independent denim (crop and native identity, if selected)
tee front (if selected)
```
Temporary base generated from original each renderer initialization, only selected when tee active. Every render clears frame, including previous state. Shoe swap changes only the shoe region; masks never persist after clearing outfit. No motion physics or body changes. This narrowly verified pass order only applies to these asset versions; use contact-specific manifest order for other garments, not arbitrary category stacking.

## QA disposition
| Gate | v0.7 result |
|---|---|
| A00 fixed master | Replayed SHA, dimensions and exact all-off rendered pixels pass |
| A01/A02 tee collar and sleeves | Preserved owner-approved isolated tee paths; re-inspected full outfit, no renewed owner approval needed for archived isolated result |
| A03 bottom | Visual pass candidate: denim covers baked shorts/legs, hands outside. Both top/denim states rendered. |
| A04 shoes | Full denim looks visually inspected, corrected exposed toes; separate bare-ankle accuracy unapproved |
| A05 top/bottom | Visual pass candidate: seam and hem plausible, no visible charcoal tank gap; control crop included |
| A06 bottom/shoes | Two reviewed shoe pairs under exact same hem; raw-before/calibrated evidence |
| A07 full outfit | Two complete looks rendered, visually inspected; owner review pending |
| A08 alternate swap | Actual pixel test pass in shared Node Canvas core; no live browser or device interaction verification |
| A09 outer/accessory | Pending; next high-value contact proof |
| A10 fallback | Viewer warns diagnostic rather than representing actual layout fallback. Full app integration pending. |
| A11 browser | JS syntax checked; executable missing; no interactive browser claim |
| A12 iPhone | Not tested |
| A13 throughput | Six new generations counted for three asset additions, calibration decisions logged; not timed, broader families untested |
| A14 benchmark looks | Two candidate complete generic looks, owner review pending; third and target-device pending |

Repeated the same 12 states (top on/off × denim on/off × 3 shoe choices) after intervening outfit; all state hashes deterministic and distinct. All-off raw RGBA matches immutable master rendered directly. Switching between full outfits changes 26,825 pixels, y1426–1573 exclusively; returning to first outfit restores exact pixels. These tests verify render mechanics, not fashion scoring, visual perfection, browser equivalence or approval of all 12 state combinations.

## Reusable asset acceptance rules — update
- Treat source canvas drift as expected potential error: measure dimensions and alpha, establish asset's crop/placement in raw native coords, maintain master unchanged. Record registration instead of demanding impossible exact generation alone.
- If split left/right photographs/objects need independent registration, use source region crop and explicit native translation. This is appropriate for separated shoes. It is not a general fix for joined pants, tops, body proportion changes or gross pose mismatch.
- Place by contact geometry; preserve fabric opening depth. Same color family can reuse geometry only after verification; a second silhouette requires its own calibration.
- Keep raw files + source hash + bounds (nonzero and threshold) + metadata and before/after. Review at full native size and scaled phone view where possible, on at least 2 backdrops. If region limits exclude actual fabric, revise manually and test. If anatomy or drape is incompatible, reject/redo and use layout fallback in the actual app.
- Cap new work to one new family at a time. Unknown combos remain visual unsupported, not a styling rejection. No automatic outfit scoring or actual shopping recommendations from art.

## Next step — narrow experiment
1. Owner review the two complete looks and confirm the level of artistic quality/footwear appearance. Test standalone HTML on phone/browser, controls and full/zoom backgrounds; document actual device, browser and behavior. If local file opening is limited by iOS, use a private local HTTPS/localhost test with no personal references exposed.
2. Add one open light jacket/overshirt over the existing tee (new contact family: front/back opening and sleeve/hand cuffs). Worn-first art, separate visible garment extraction, preserve pose, audit cutout/collision and active state. Test over existing two looks; record prep duration. Don't assume all open/closed variants share art.
3. Add one simple accessory after jacket if credible: cap or chain (distinct head/neck contact); test with outfit on/off. Consider casual shorts and socks only after separate ankle/rear rim and baked base geometry review.
4. Then decide whether curated asset count is worth the effort and complete three distinct benchmark looks with owner review. A third benchmark must be stylistically different, not just another shoe recolor. Test actual target iPhone rendering, memory, accessibility and offline restart. App matching/catalog/layout functionality still planned. No automatic image-generation service and no paid dependency.

Stop if imperfect layers need extensive custom work per pair. Preserve primary usefulness through photo-based layout and conservative styling/shopping rules. Never sell an approximate mannequin as virtual fitting.

## Generation template for next assets (recommended, adapted from this experiment)
Use the exact master PNG as image reference in the first step, not a screenshot of preview or a new generated mannequin. Reuse the exact dressed output as image reference in the second. Save literal prompts for all future generation calls. Denim and runner prompts from this session are summarized in the ledger and not preserved verbatim; the following template is an adapted repeatable recipe, not a claim that the prompt produces guaranteed pixel alignment.

**Worn stage.** Edit only [specified body/clothing region] of the provided fixed mannequin. Dress him in [garment construction, shape, rise/sleeve/hem, color/material, detail, styling state]. Preserve exact pose, body proportions, smooth head, brown skin, hand positions, feet orientation, canvas framing and scale; no crop or camera rotation. Neither change other base clothes nor add accessories. Realistic polished sculpted fashion-art aesthetic, same lighting direction, fabric hangs as worn. Preserve natural occlusion at [named opening/contact]. Full portrait, transparent background, no ground shadow, no text. This reference is for garment-only extraction registered to this exact master.

**Extraction stage.** Precisely isolate only the visible [garment] from the dressed reference. Keep full native portrait canvas with the same location, scale, left/right orientation, angle and visible fabric folds, seams, texture and light. Remove all mannequin, skin, other clothing and background including body pixels inside openings. Do not generate hidden interior fabric, rear collars, sleeve holes crossing the arm, new shadows, reposition, center or tightly crop. Actual transparent alpha. Save raw, inspect alpha & reference registration. Runtime asset should use calibrated source region, not automatic full-canvas scaling.

**Explicit garment descriptions tested in this session:** washed charcoal/dark denim, relaxed straight leg, believable fly, seams, folds, hem over the shoes; cream/gray neutral retro runner, recognizable laces, layered materials and tread; dark espresso penny loafer, subtle tonal stitching, realistic leather, clean traditional penny strap, black lug soles, no socks. Worn source generation for shoes used the bare foot master and its original foot angles. If visual generation fails to hold these rules, correct once then reject if workload disproportionate. Prompt is direction; source inspection, placement, masks and compatibility record are acceptance.
