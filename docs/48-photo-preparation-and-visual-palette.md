# Intake refinement — visual color palette and photo preparation

December 19, 2026. Owner observed color choices shown as words during Add Piece and asked whether arbitrary photos can be cropped/normalized, the garment isolated, color/material/silhouette identified, and corresponding named shoe models and colorways displayed on the mannequin.

## Implemented now: visual color selection (source only)

The existing quick picker showed seven circular swatches, while the expanded More colors sheet rendered text-only buttons. Both now use a common visual palette selector with a 34 × 30 px swatch, readable name, minimum 70 px action height, bordered selected state, check icon, aria-pressed and focus outline. The selected color also appears as a visible chip in intake even if it is not in the seven quick choices. White/light swatches have visible borders, Other is visually marked, labels can wrap and small widths reflow. Colors are **approximate canonical color families**, not exact fabric or verified shoe colorways. Preserve all existing palette keys, matching rules, existing photo bytes, schema and explicit mannequin mapping invalidation. No new colorway or art support claimed.

Node/build `npm test` passes, including actual application markup/action assertions for all color options, extended-color selection and preserved canonical values. Added real browser intake checks for nontransparent, visible swatches, dimensions, labels and selection persistence; new actual browser/phone visual verification pending. Previous 10/10 browser results pertain to source `665496c`, currently privately deployed Site version 3. This color correction remains in main source pending next regression/promotion, not a silent change to owner deployment.

## Product requirement: photo preparation should tolerate everyday photos

Photo variability is a core workflow issue, not owner error. Current version checks original JPEG/PNG/WebP file size and decoding; shows photo tiles and Layout without changing original bytes. It does **not** crop to the garment, remove backgrounds, extract hues, classify clothing, resolve exact shoe model from pixels or harmonize garment scale. A square tile can visually center-crop an image without actually preparing the garment. Native picker and HEIC behavior require device evidence.

Proposed sequence; implementation is owned by app lead except the independent art geometry and color-region masks:

### P0 — dependable, reversible local photo editor

- After selecting photo, preview original and prepared view. Offer fast skip / use original; crop, rotate, straighten if useful, pinch/drag with accessible buttons and reset. Normalize the preview canvas with consistent padding, aspect and garment bounds; allow shoes as pair and accessories as single item. Keep original bytes and any derived crop/view separately, including immutable history and backup schema compatibility. Use bounded downsampling and release temporary pixel buffers. Explain blur, low resolution, unsupported HEIC or size limits without inventing quality or deleting source.
- Test varied portrait/landscape, tilted, uneven lighting, crowded room, hanger, clothes laid flat, dark item on dark background, white tee on white background, two shoes, pattern/multiple colors, large/corrupt/unsupported file, existing photo replaced, history/export/import, reduced motion and real iPhone. One or two actions for good photos; avoid compulsory long editing. Acceptance is garment visibility and preserved original, not identical appearance.

### P0 — background isolation feasibility and graceful fallback

- Browser Canvas supports crop/downsample/pixel reads without upload (MDN getImageData: https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData). For clean contrasting backgrounds, optional deterministic simple-background removal/edge flood may be suitable, but cannot reliably handle clutter, shadows, similar colors or busy fabric. Never infer material from removed background.
- Evaluate an appropriately licensed, version-pinned, locally runnable segmentation model (e.g. browser ONNX/WASM through Transformers.js: https://huggingface.co/docs/transformers.js/en/index; background-removal task support: https://github.com/huggingface/transformers.js). No license, model, performance or cost acceptance until verified; do not add large mandatory ML download or paid cloud API. Measure on owner iPhone/Safari, memory, execution time and accuracy on varied actual photos, model size and distribution/retention. Optional explicit download and offline operation only if permitted and practical. No sending real wardrobe photos to third parties. A reviewable mask, keep-original/reset and manual crop fallback are required. Decline when garment selection is ambiguous (multiple items, body, clutter); never erase content silently.

### P1 — assisted intake and reference candidates

- Local color reading: sample within the user-selected garment area/segmentation foreground; multiple dominant colors and actual color chips, user tap to sample/correct, map to existing style palette only as an adjustable suggestion. Avoid white background, black shadows, glare, and highlights bias; retain primary/secondary colors separately from material and exact model regions. No claimed exact dye color from uncalibrated lighting.
- First improve metadata-based matching: garment category/type, cut, silhouette, construction, collar, material and named model, with image-first comparable references. Choose top few and show why; keep manual search/skip and explicit confirm.
- Experiment with local visual similarity/classification only after foreground isolation and real dataset checks. Unknown garment category, material and cut must remain unknown when unreliable. Generic image embedding similarity may rank shapes but cannot establish exact model, fabric content, physical fit, logo or official colorway. Do not auto-assign an unapproved art asset or fake a confidence value. Evaluate on actual varied garment photos with correct equivalent, alternatives and no-match cases; report wrong matches and abstentions.
- Match user-selected named sneaker models to art branch registered actual model approximations, not just same color. An exact/approximate model link is separate from original photo and reference. Never confuse Jordan 1, Jordan 3, CDG Converse, AF1, etc. Art must have owner-accepted pose/contact support and explicit base palette or approved region recolor support. Colorway editor follows base shape mapping, with independent regions for upper overlays/underlays, laces, trim/logo, sole; preserving material shading. Expose known reference-supported schemes only as verified names; owner custom schemes otherwise. Render approximate rather than true fit; Layout fallback when unsupported.

## Release sequencing

Intake visual-color correction is ready in source. Desktop suite last passed on prior version; do not label new build browser-verified from Node/VM checks. Continue photo editor first while separate art branch works on pose-native expansion. Follow with foreground removal proof + color sampling, reference ranking, material/silhouette evaluation and gated region colorway editor. No backend, no automatic AI-generated photos, no catalog new items required to perform local editor design. Actual owner images/acceptance and phone device performance checks needed at each meaningful gate. No deployment this increment.

**Follow-up checkpoint:** [reversible photo framing implementation and tests](49-reversible-photo-preparation.md). Manual crop/rotate/normalize shipped to source only; all automatic recognition and foreground isolation remain requirements, not implemented.

**Follow-up:** [plain-background cutout and capture-outline plan](50-plain-background-cutout-and-capture-guides.md). Local heuristic only, with explicit review and refusal. More robust semantic segmentation, sampled colors and assisted recognition remain open.

**Follow-up:** [local photo color assistance](51-local-photo-color-assistance.md) implements user-selected patches and reviewed-cutout candidates, without auto-assigning metadata. Reference ranking and recognition remain open.
