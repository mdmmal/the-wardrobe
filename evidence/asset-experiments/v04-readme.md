# Wardrobe v0.4 — worn-first asset correction
2026-12-17. Supersedes the v0.3 isolated-tee generation method, not the whole Wardrobe project.

## What changed
The v0.3 tee was effectively a ghost mannequin product image with a visible interior/back collar. Scaling alone couldn't make that realistic. The owner identified this defect; v0.3's first tee is rejected for production.

1. Generate an illustration of the exact fixed mannequin wearing the garment in situ. Preserve pose, exposure, framing and body as closely as possible.
2. Use that completed dressed reference to generate a transparent visible-fabric cutout, with body-occluded regions absent, no rear collar or tags.
3. Render the candidate on the original immutable master, not the dressed reference's regenerated body.
4. Inspect both light/dark backgrounds. If limited residual base shoulder pixels appear outside the intended garment silhouette, record a reversible, per-item hide region or reject the asset. Never blindly resize or use a mask for other items. The mask must affect only the base buffer and only while the exact asset is worn; it cannot hide skin that should be visible.
5. Promote only after review, plus test with neighboring garments and other layers. If master geometry drifts too far, reject/regenerate. A more exact human-reviewed segmentation workflow would be preferable for more complex garments/materials.

## Findings
- Dressed source: 992×1586 RGBA. Its neckline is natural, but the model didn't preserve all body pixels. Sampled mean absolute RGB differences vs original in face/forearm/leg interiors: 5.75/8.26/5.99 on 0–255 scale.
- AI-isolated visible fabric: 992×1585 RGBA, exact master canvas, no need for scaling or translation. No independent back collar. AI extraction is not exact pixel matting; fine fabric and boundaries may drift.
- Raw recomposition: failed shoulder coverage (skin and dark tank edges appeared above shoulders).
- Corrected recomposition: apply two manually defined hide rectangles to a temporary master-only canvas in y258–405, x0–431 and x559–991. Then overlay unchanged shirt at 0,0. This visibly removes protruding shoulders/tank while preserving neck and arms; slight occlusion of base silhouette is an illustration correction, not physical fit. At close zoom there may be faint edge artifacts, including around collar joins. Not a general-purpose segmentation method.
- Light and dark QA composites rendered via the Canvas implementation, visually checked. No source PNGs altered.
- Unmasked raw/previous method/new masked can be toggled in the HTML. Browser runtime not tested here; code syntax verified.
- No pants/shoes/hoodie interactions proved yet. All future items need per-asset QA. Full-body look remains illustrative, not a virtual fitting result. Real photos can support the separate flat layout.
 
## Files
- manifest.json: source hashes, placement, provisional base-mask coordinates
- assets/: exact master, generated dressed source, generated cutout, previous rejected asset for comparison
- qa/: before/after rendered composites on light and dark
- Wardrobe-Worn-Asset-Test.html: self-contained local viewer, no dependencies or AI calls
- render.mjs: optional Node.js QA reproduction (@napi-rs/canvas)
- PROMPTS.md: exact two image-generation prompts; use built-in image generation for new garments.
