# 14 — Open outerwear & headwear layering v0.8
Recorded 2026-12-17. Current checkpoint for the open-jacket and cap contact experiment. Supersedes the corresponding pending tests in docs/13, not the original product requirements or earlier approved tee sleeve correction. No live deployment or external repository commit.

## Decision and outcome
The owner authorized the next experiment after v0.7. Assistant selected a muted olive open canvas workwear overshirt and washed black unbranded baseball cap, as illustrative sample assets, not asserted ownership or purchase recommendations. These are two new independent runtime layers; neither contains a body, inner shirt, other garment, or flattened composite. The previous master, tee, denim and shoe art are exactly preserved. Reference artwork is not runtime body art.

Eight complete candidate render combinations keep the ecru tee and charcoal denim fixed, two shoe choices × jacket on/off × cap on/off. Visually inspected overview on light/dark backgrounds, with head, collar, cuffs and under-arm detail. All other toggle states are diagnostic only. This is mechanically useful proof of an additional layering family and headwear family, not proof of fashion recommendation quality or physical fit. New visual acceptance still belongs to the owner. Gate A remains OPEN: no actual browser/iPhone execution, no multi-style benchmark utility review.

## Actual generation and calibration
Four image generation calls: worn and extraction for jacket, worn and extraction for cap, one each. Each worn input used the exact v0.7 composite created from the immutable master and approved tee, not an independently generated body. This was a deliberate adaptation of the prior master-first recipe because an open overshirt must coexist with the existing tee. The exact image input is preserved in qa/jacket-input.png. Literal prompts preserved in prompts.json. Both raw worn references and extraction PNGs unchanged. Separate hands-on prep time not instrumented; total conversation time includes generation, inspection and packaging, so cannot substantiate production throughput. Multiple calibration trials recorded, no extra generation calls.

| Asset | Raw extraction canvas | Alpha >=8 bounds | Source crop | Registration | Extra handling |
|---|---|---|---|---|---|
| Olive open overshirt | 992 × 1585 | x42–949, y271–1272 (half-open) | [30,260,960,1285] | uniform 0.60 scale; translation [198,77] in target native pixels | one active inner-arm gap mask |
| Washed black cap | 992 × 1585 | x419–566, y46–154 (half-open) | [410,38,575,162] | identity scale and translation | none; direct overlay |

Worn references both 992×1586. The jacket extraction did NOT retain worn scale despite explicit prompt; it enlarged ~1.67× and changed location. Trial using 0.60× + [198,77] visibly fits reference contact landmarks. Scale applied only during canvas drawing; no raw asset overwritten. Placement of collar tips and both cuff openings judged against immutable head, wrists and existing inner tee. Tested right panel translation -6 and -12 and five-pixel vertical shift: removing the skin sliver by shifting panel caused outer tee leakage, so rejected. Use original calibrated jacket scale/translation plus narrow, garment-specific underlayer mask path:
```
M 649 642 L 656 646 L 664 687 L 668 710 L 651 710 Z
```
This only clears the temporary underlying outfit inside that contact region when the open jacket is selected, before the jacket draws. Actual mask difference is 493 pixels. No source body modification, no global body or garment masking, no hand reconstruction. Rendering underlying layers into reusable transparent scratch surface avoids punching the stage background. Unselected jacket bypasses scratch entirely, reproducing prior renderer exactly. The open front reveals the actual existing inner tee, not an ecru patch baked into cutout. Cap is an identity-cropped independent overlay; no face repaint, hair removal or added facial shadow. Brim-contact lighting is simplified compared with generated dressed reference; accepted here as an illustration candidate only. Collar and hem positions are approximate, not garment sizes.

## Renderer order
```
if tee: tee rear sleeve
master (temporary tee shoulder mask only when selected)
selected shoe pair (registered per foot)
denim if selected
tee front if selected
if open jacket: local underlying contact mask, then jacket front
if cap: cap front
```
Only verified for these exact variants. Jacket with no tee, different inner shirt shape, closed jacket, different arms, jewelry, rear collar, boot and other styles require fresh visual validation. Jacket-only state may show base modesty clothing, not supported as an outfit. Cap and jacket may coexist because their contact regions do not overlap. Chain watches and bags not proven in v0.8; no claim their ordering can be inferred.

## Verification and evidence
Under prototype/outfit-v08: manifest.json (canonical relative to assets), render.js (shared browser/Node), test.cjs (replay checks), evidence.cjs (review board), build_viewer.py and template (self-contained HTML), raw assets, exact prompts, QA PNGs. spec/renderer-assets-v08.json is identical copy. Tests from the consolidated archive: cd prototype/outfit-v08; node test.cjs (requires @napi-rs/canvas); node evidence.cjs; python3 build_viewer.py. Historical outfit-v07 sibling required for regression test. Test asserts exact source SHA/dimensions for 12 records. Existing 12 states exactly equivalent to previous renderer. The 48 toggles (tee 2 × denim 2 × shoe 3 × jacket 2 × cap 2) are distinct and deterministic after intervening full outfit. All-off exact immutable base. Jacket switch changes 217,259 pixels only in x219..772 y238..842; cap changes 11,738 pixels only in x416..568 y44..155. Shoe swap retains identical 26,825-pixel difference y1426..1573 in every cap/jacket setting. Independent contact boundaries verified by equal diff counts/ranges when companion garment toggled. Exact reset tested.
 
HTML is offline, seven embedded PNGs, same core renderer, independent toggle controls, full view, headwear, collar/sleeves, cuffs/hands, waist and shoe views, light/dark background and clear/reset. Script syntax checked with Node. Browser executable wrapper is present but binary missing; no browser screenshots or actual iPhone tests. No deployed private images or external network. Browser/device remains an owner verification step. No app inventory, photo persistence, real shopping recommendations, matching intelligence, or fit system represented by this viewer.

## Gate disposition update
- A00–A08: preserve prior isolated approval and regression pass; two former complete combinations unchanged.
- A09: new open jacket and cap are visually credible candidates in eight rendered complete variants; masks/crops tested. Owner approval still pending. No general outerwear/accessory coverage.
- A10: incomplete states labeled diagnostic, not a completed layout fallback implementation.
- A11/A12: browser and iPhone pending (missing Chromium binary here). Verify actual open/reload, independent toggles, clear/reset, zoom/backdrop, latency, memory and visual crop fit on target.
- A13: four new generation calls; actual calibration trials/mask recorded; no measured prep times. Need timed small sample before multiplying silhouettes.
- A14: eight closely related combos of one base outfit, **not eight stylistically diverse outfits**. A third different benchmark and fashion utility owner review remain outstanding.

## Next
1. Open the HTML in actual target browser on iPhone or desktop. Review quality/contacts and interactive behavior, confirm whether imagery is useful enough for daily styling. Do not confuse this progress with production app.
2. Prioritize a meaningfully different outfit silhouette (relaxed light trouser or comfortable elevated everyday) after device review; use existing pieces where appropriate. Optional jewelry chain only if needed as next neck/collar contact test. Do not generate large catalogs before the device and utility gate. If mask burden too high, use accurate photo-based Layout for unsupported pieces.
3. Once approved, build the local-first wardrobe/intelligence vertical slice, not a broad catalog generator. Continue all original shopping and styling requirements unchanged; generated illustrations remain an optional approximate way to visualize pieces.

## Subsequent owner review (2026-12-17)
**Rejected:** owner identified cap proportion, collar-side gaps and incorrect cuffs. Earlier visual candidate inspection is not a pass. See docs/15 for the corrected v0.9 candidate; no v0.8 cap/jacket production approval.
