# 09 — Visual pilot and current prompt workflow

**Current revision:** v0.6. This file replaces the old v0.2 isolated-art prompt and provisional 1000×1600 geometry. Refer to docs/10 for authoritative production and depth rules, docs/11 for exact prompts used in the improved worn-first experiment.

## Current master
One approved, smooth-faced brown-skinned relaxed front mannequin, `pilot-front-a-v3`, native 992×1585 RGBA. Use the exact approved PNG in assets/mannequin as the source of truth, with visual landmarks in spec/master-geometry.json. No need to regenerate the mannequin or prompt during normal outfit changes. The original body proportions are approximate, not measured sizing. Only front pose is supported.

## Current visual proof
- v0.2: old procedural SVG Style pilot demonstrates layout, state, swapping and sample recipes. Its old canvas is not compatible with v0.6 assets. Use it as a UX proof, not production artwork.
- v0.3: isolated generated tee rejected because back collar looked pasted on.
- v0.4: generate actually worn, then isolate visible fabric; rear sleeve still occluded the arm incorrectly.
- v0.5: manually traced rear sleeve fabric and reordered behind arm, front fabric above. Owner approved this single visual correction on 2026-12-17. Corrected neckline and shoulder mask preserved. Primary proof: prototype/depth-v05/Wardrobe-Depth-Test.html. Light/dark and closeup renders included. Candidate has native coordinates, no scaling. Render evidence and JS syntax checked; browser/device and full outfit combination not yet verified.

## Generate future clothes
1. Attach actual approved master and use docs/11 stage 1 (dressed reference) with garment-specific details from docs/10.
2. Extract only visible worn fabric using stage 2; do not invent inside back collar or paint skin into garment. Recompose with original master; do not trust regenerated body. The current imagegen extraction is a new image and may drift; a precise local mask is a candidate improvement, not proven.
3. Use local vector masks for rear/front fabric and item-specific base visibility. Trace or review contact zones using the exact variant, not global order. Preserve source bytes and explicit pose placement.
4. Test standalone, contact pairs/triples and actual phone. Record approved combinations; never claim all pairs compatible. Use photo/layout when unsupported. Do not generate additional master poses merely to accommodate one piece.
5. Generate separate flat product art, or use actual closet photo/cutout.

### Example flat variant prompt (proposed)
> Create ONE isolated product-layout illustration of the exact same garment as the supplied worn reference, matching color, cut, construction, texture, seams, hardware and artistic style. Front-facing fashion flat or naturally laid-flat product, all edges visible, no mannequin/other items. Transparent background, no logos or text, no floor shadow. Center with modest padding. Retain true garment proportions. This is the independent flat-view counterpart of the same wardrobe archetype, not an on-body layer.

Never morph a flat image into garment geometry. Transition through movement and crossfade into a validated on-body composite.

## Immediate proof sequence
See docs/10 section 7 and docs/12. Begin with washed straight/relaxed denim, neutral low-top sneaker pair and tee; then open outer layer plus accessory. Test meaningful silhouette variants before a broad library. After those pass, integrate Layout and Mannequin in one canonical outfit demo. Three benchmark looks, one elevated everyday, target iPhone test, scope and effort review before any further expansion.

Actual source PNGs in assets; current normalized manifest in spec/renderer-assets-v06.json; replay and evidence in prototype/depth-v05; failed attempts in evidence/asset-experiments. Historical v0.3 prompt is retained as evidence and explicitly not current production guidance.
