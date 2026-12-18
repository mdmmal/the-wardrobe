# The Wardrobe — master garment-generation protocol v0.3
Date: 2026-12-17. Supersedes only the proposed mannequin geometry and asset-registration instructions in v0.2.
 
## Reference, not recreation
Attach the exact `assets/pilot-front-a-v3__master.png` as the first reference to every on-body generation. Use the finished image, not the original photos and not an independently generated mannequin. It is the approved faceless, brown-skinned, softly shaded illustrated body in relaxed front Pose A. The underlying proportions are an artistic approximation of the owner's photos, not measured geometry. Keep its original image bytes and immutable ID. Only the garment changes.

Native canvas 992 × 1585 px, top-left (0,0), x increases right and y increases down. Master center x=496. See `master-geometry.json` for positional references. These are approximate visual landmarks. Image generators may return slightly different dimensions or position even when explicitly instructed; no assumption of pixel-perfect compliance.

## Reusable prompt — on-body layer
Attach master image as the placement reference and optionally a garment-only design photo (reference 2). If making a color sibling, attach the approved worn garment as reference 2 instead. One garment per output.

> Create exactly ONE isolated clothing/accessory layer for the supplied fixed full-body 2D fashion mannequin, to be digitally composited on top of this exact reference. GARMENT: [category, fit, cut, length, material, color, construction and detail]. Match the premium soft-shaded editorial apparel illustration style; realistic fabric weight, seams, stitching, folds, matte material, restrained highlights, subtle texture, no distracting background. The master is a tracing/placement template; DO NOT reproduce or modify its body. The garment must occupy its actual position on the mannequin. Retain the original full portrait canvas, 992 × 1585 px or nearest attainable size at this aspect ratio, including all transparent space. Keep the front-facing pose, body scale, camera and lighting consistent. [CATEGORY ANCHORS AND COVERAGE]. Output only the garment itself, with no model, head, skin, hands, legs, unrelated clothing, logos, labels, floor shadow, borders, captions or props. Openings and every area outside the garment MUST be genuinely transparent. Preserve the entire full-height canvas; no tight crop, no centering the item as a product photo, no rotation, no perspective change. If an opening would reveal the reference body's skin, leave it empty. This is an on-body layer, not a flat lay.

Replace brackets before submission. For tops with a lower neckline or cropped hem: the master has a baked charcoal tank; do not accept visible tank unless deliberately styled underneath. A lower-neckline version may need a separately validated compatible base with identical projected body geometry. For short trousers above the baked shorts' hem, the same issue exists. Do not solve by painting skin onto a garment layer.

## First prompt used, exactly as supplied for this pilot
> Create exactly ONE isolated clothing layer for the supplied fixed full-body 2D fashion mannequin, to be digitally composited on top of this exact reference. Garment: ivory/ecru heavyweight cotton short-sleeve T-shirt, relaxed slightly boxy silhouette, dropped shoulder seam, substantial rib-knit crewneck, mid-bicep sleeves, clean waist-to-upper-hip length, lightly textured cotton and refined subtle illustrated fabric folds. Match the same premium soft shaded editorial apparel illustration style. CRITICAL: Use the attached mannequin as a tracing/placement template; the garment should be at the mannequin's actual torso and shoulder position, not centered as a product image. Preserve the original portrait canvas (992 wide × 1585 high or exact same proportions), scale, front-facing pose, centered chest and attachment landmarks. Shirt neck opening centered at x 496, approx y 295–350; shoulders approx x 310–690 at y 300–380; sleeves follow upper arms outwards then downward to around y 480–515; hem centered at y 715–745. The shirt must fully cover the original charcoal tank when overlaid. Output only the garment itself, with no model, no skin, no hair, no face, no hands, no legs, no shorts, no extra clothing. Make empty space above and below, including the neck opening, genuinely transparent. Retain entire full-height canvas including its transparent regions, do NOT crop/tightly center the shirt, no floor shadow, no logos, no captions, no reference silhouette. One isolated on-body T-shirt layer, not a flat lay.

Result: 992 × 1586 RGBA. Native alignment leaked shoulder straps. Corrected provisionally using one uniform scale of 1.06 and y=-38 px. The prompt did not guarantee registration, and these correction values apply only to this asset. Updated instruction for future crewnecks: ensure fabric covers the master's entire shoulder contour and tank straps from approximately y=260 through the sleeve; opening permits only the exposed neck skin. Allow intentional waist-length variation, but cover tank unless an explicit layered look is requested.

## Category instructions to append
| Category | Instructions |
| --- | --- |
| Tee / polo / crewneck | Center around x496. Shoulders cover upper tank edges (y≈260–390); sleeves follow upper arms; untucked hem near upper hip y≈720–750; no unintended tank leakage. A tucked variant must be separate. |
| Long-sleeve / hoodie / knit | Same shoulders, sleeves to wrists near (279,806) and (704,806); leave hands separate. Full hood behind neck is optional rear layer; open jacket and closed jacket are distinct assets. |
| Straight/wide jeans / cargo / chinos | Waist around y690–745, hips x349 and 644, crotch near y858, knees y1080; follow actual leg stance and fully hide base shorts through y945; ankle hems around y1435–1500 depending on break. Do not overlap hands unless separate occlusion mask exists. |
| Shorts | Match waist and legs, cover the base shorts through y945 unless a compatible alternative base is explicitly created and approved. Length must be visually intentional. |
| Footwear | Pair on the exact front stance. Ankle anchors near (365,1435), (620,1435), soles y1557. Cover toes and bare foot silhouette. Prefer paired assets; test jeans over shoes and shorts with socks. |
| Accessories | Anchor chains to neckline/upper chest; cap to top of head/ear geometry; watch to one wrist; glasses or bag only if needed. Transparent gaps are crucial. Rear/front components only if necessary. |
 
## Flat layout prompt — optional companion, never substitute for worn layer
> Create a separate detailed product illustration of [same garment identity as approved worn reference], isolated transparent background, neutral light, flat front presentation, accurate construction, preserve its palette, seams, graphic placement and material, no mannequin or styling. Center the item in its own layout tile with padding, no floor or shadow. Do not use this product illustration as an on-body layer.
 
Actual photographs can replace flat-view art, using manual crop and optional local background removal; actual photos do not automatically turn into pose-compatible worn art. A photo of the owner in an outfit should be stored as an outfit record, distinct from estimated render. Link all variants through a single item ID with distinct asset IDs.

## Review before cataloging
1. Save raw original PNG; record source dimensions, alpha, SHA256, unique candidate ID and pose ID.
2. Compose at native scale; inspect on light/dark backgrounds. Check neck, hands, bare feet, waist, existing base garments and edges.
3. If necessary correct x/y and uniform scale only. Record transform rather than modify raw source. The renderer uses top-center pivot (496,0). Large changes, wrong silhouettes, or incompatible openings require regeneration or a proper separately approved layered solution.
4. Use alpha-8 bounds for diagnostic sizing only; that threshold does not edit pixels or guarantee clean edges. Review halos/stray semi-transparent pixels.
5. Test with nearest neighboring layers: tee + pants, pants + footwear, tee + jacket, shorts + socks/shoes. Open jacket layers may need rear/front components. Layer ordering is not a universal solution to overlap.
6. Mark candidates unapproved until reviewed, then promote with versioned metadata. Never silently use artwork from the wrong pose.
 
## Pilot sequence (avoid waste)
1. Calibrated ecru tee (candidate included).
2. Washed relaxed straight denim or dark cargo trousers; verify waistband, native stance, hand overlap.
3. Neutral low-top sneaker pair; verify floor/feet, full pant break and shorts.
4. Open charcoal hoodie or overshirt; verify sleeves and neck.
5. Silver chain and a cap; verify accessory placement.
6. Only after a complete test, generate small batches of silhouettes, then selected colors rather than every possible combination. Start with assets that match wardrobe and shopping targets.
 
## Mannequin prompt policy
No fresh mannequin generation during normal use. Keep the exact PNG as the master, not a prompt as the source of truth. The exact historical final mannequin prompt is not available in this package; record the approved visual reference and source hash instead of inventing a prior prompt. If a new body or a new pose is needed, it is a separate master and its garments need independent registration.
