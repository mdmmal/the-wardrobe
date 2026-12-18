# The Wardrobe — master asset addendum v0.3
2026-12-17 | Personal, free/local prototype
 
This is an addendum to project v0.2, not a replacement for the outfit engine, closet, shopping specification or earlier project documentation. The earlier Style Pilot's temporary SVG geometry is separate; do not drop this artwork into its old canvas without integrating the native-coordinate contract. No original personal photographs are included.
 
## Start here
- Open **Wardrobe-Alignment-Studio.html** directly in a browser. The exact mannequin and first garment are embedded; no internet/account/API/backend needed. Toggle layers, optional anchor guide, background, adjust position and uniform scale, import PNG, export placement JSON or a transparent preview. Imported artwork and sliders are session-only; no persistent closet.
- **Wardrobe-Master-Garment-Prompt.md**: reuse this with the attached exact master for on-body assets. Flat-layout companion instructions included.
- **master-geometry.json**: the immutable native 992 × 1585 coordinate system, pose identity, hash, approximate landmarks and layer rules.
- **garment-manifest.json**: first raw sample and its provisional correction.
- **assets/**: exact source PNGs, no modification.
- **qa/**: true composites produced using the same transform as the intended viewer. Raw preview shows the shoulder error; calibrated previews show its provisional correction on light and dark.
- **build_studio.py**: optional standard-library Python build of self-contained offline HTML.
- **render_qa.cjs**: optional Node QA renderer requiring @napi-rs/canvas. No dependencies for viewing the HTML itself.
 
## Decisions locked
One smooth-faced, brown-skinned illustrated relaxed front pose, based visually on owner references. No regeneration for each outfit. Stable ID pilot-front-a-v3. All worn art is rendered on this exact coordinate system. Full-height transparent PNG preferred, but actual image-generator dimensions are verified and explicitly recorded. Compositor clips to native canvas, without stretching assets. Different pose requires different asset registration. Art is a preview of silhouette, not a virtual fitting room or accurate measurements.
 
## Runtime plan
Asset IDs identify cut/fit/pose/view rather than individual photo files. Closet items link to generic worn art or user photo (flat layout); generated equivalents remain labeled approximate. Use rear pieces behind body only where needed; shoes then trousers, untucked tee above pants, outer layers above inner layers, masks/front accessories as needed. Tucked tops require a separate cut or controlled waistband mask. Hand/leg/shoe overlaps must pass QA. Avoid generic full recolor until fabric and shading quality are checked. If no compatible asset, show real photo/flat layout or clearly mark preview unavailable, not a misleading composite.
 
## First result
Generated ecru shirt returned 992 × 1586 RGBA. It was close but not precisely placed. At raw x=0 y=0 scale=1, tank straps and bare shoulders appeared above the shirt. Provisional x=0 y=-38 scale=1.06 around top-center (496,0) renders a credible basic tee with no visually obvious strap leakage in light and dark previews. It is not yet accepted as production art. The baked tank and shorts constrain garment lengths and openings. Treat these as important design constraints, not evidence that every category works.
 
## Validation and limitations
PNG dimensions, alpha bounds and hashes checked; raw and calibrated composites rendered via an independent canvas implementation and visually inspected. Low-alpha stray pixels exist in both assets; artwork bytes preserved. Browser launch failed because the installed Chromium executable target is missing. HTML JavaScript syntax and embedded source identity checked, but interactive browser runtime and mobile behavior were not verified here. Open locally to test controls before promoting. No full outfit composition, accessory occlusion, exact clothing fit, pose dynamics, recoloring or production catalog is claimed. A complete multi-layer outfit is the next gate before any bulk generation.
