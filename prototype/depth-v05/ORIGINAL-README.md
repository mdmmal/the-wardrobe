# The Wardrobe — garment depth correction v0.5
Date: 2026-12-17

## Problem
Owner reported both sleeves showed uninterrupted rear/inside rim even across the arm, repeating the original collar defect. The v0.4 single foreground layer is rejected as a complete solution. The exact approved master and v0.4 generated cutout are unchanged. This addendum replaces its layer-order assumption only; other project documents remain applicable.

## Corrected layer contract
The fixed-pose asset now includes manually reviewed vector paths specifying which visible fabric belongs behind the body. Take the original cutout, partition it into rear and front garment buffers. Paint in this order: rear garment component; base mannequin with its garment-specific shoulder-hide regions; front garment component. In the rear sleeve region the actual arm alpha masks the fabric underneath. Outside the arm silhouette some inside rim remains, as appropriate for a loose sleeve. The effect is reversible and does not mutate any original art. Use original canvas 992 × 1585 with identity pose placement.

The same technique can be generalized conceptually to neckline, hoods, straps, wrist accessories and trousers/shoes, but their masks/order will differ. In a full outfit, not all rear garment pieces should globally be behind the whole outfit; use explicit per-item component order and test adjacent pieces. Never draw all cutout pixels as a single front layer by default. Never reuse a traced cuff mask for an incompatible silhouette or pose. Hide-masks should apply only to the appropriate temporary base buffer when the exact garment is worn.

## What was tested
- Light and dark renders of original v0.4 and depth-composited v0.5.
- Close-ups: the continuous back lip no longer spans the arm, while the rear fabric remains visible off the arm edges.
- Exact source bytes verified unchanged (hashes in prior manifest).
- Independent before/after pixel comparison confirms changes confined to the two cuff regions: light background 1,608 pixels, dark background 1,607 pixels. Bounds x247–742 and y524–559; each changed pixel classified in either the left or right cuff bounding rectangle, no changes elsewhere.
- HTML viewer JavaScript syntax validated, but not live browser-tested in this environment.
- Front/rear separation traced manually on this specific tee. The cutout still has slight AI edge/texture inconsistencies, and sleeve intersection may not provide physically accurate drape or shadows. Production acceptance and multi-garment testing remain pending.

## Reproduce
Open Wardrobe-Depth-Test.html without internet (embedded PNGs). Choose depth on/off, full figure or sleeve close-up, light/dark background. Toggle garment off to verify original master. The optional render.cjs requires Node and @napi-rs/canvas to reproduce QA PNGs. depth-manifest.json defines the fixed master, asset placement, masks, and path data. Files in qa/ are actual renders, not newly generated illustrations.

## Next gate
Do not bulk-generate. Confirm this cuff correction with owner, then test a second garment category (trousers and shoes, where hem/toe occlusion must be correct) and a layered top. Only expand the catalog if the required garment-specific mask authoring is manageable. If repeated hand-tracing becomes too expensive for personal use, use a simpler flat-lay/photo-first mode and reserve mannequin previews for curated silhouettes.
