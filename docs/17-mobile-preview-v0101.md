# 17 — Mobile preview correction v0.10.1
**Status:** Candidate correction, December 17, 2026. Owner reported that images did not appear on mobile. Exact device/browser/file-preview context and diagnostic screenshot not yet supplied.
 
## Findings and change
The prior v0.10 HTML's initial render defaults to an empty real closet, not a sample. The actual demo requires Explore demo. The mannequin's Canvas initialization sequentially awaited IndexedDB open/read. A blocked/slow storage operation could delay art setup; full-size image decoding and multiple intermediate canvases consume memory. The mobile file preview might instead restrict scripts or data URLs; the exact root cause is unconfirmed.
 
**New:** v0.10.1 uses the eight supported pre-rendered complete outfit states, selected via the same explicit asset mapping. No runtime Canvas compositor or Path2D required by this version. The source native renderer and masks remain unchanged and archived. Each native light-background render matches the earlier exact reference RGBA hash; the mobile images use the matching frame background, 660×1055 display size and high-quality JPEG encoding. Compression/downsampling intentionally changes displayed pixels, not garment geometry. These are limited to the eight currently mapped states, not generalized outfit generation. The static initial fallback displays a sample image and explains when JavaScript has not started; opening the demo does not require a storage success. Storage initialization times out after five seconds; persistent mutations remain disabled if not ready. Image failure gives visible error feedback and mannequin fallback to Layout.
 
**Size:** previous HTML 4,500,063 bytes; mobile candidate approximately 1,514,960 bytes (roughly two-thirds smaller). Embedded example JPEGs are roughly 76–85 KB. Images in actual closet still depend on actual supplied photos or a selected compatible illustrated equivalent.
 
## Scope / test
Native render hash regression passed all eight complete states. All eight compressed JPEG files decode in Node at intended dimensions. Source JS syntax and existing rule + backup tests pass; embedded images and fallback verified from file bytes. Visually inspected one compressed complete example. No actual mobile Safari/Chrome/ChatGPT preview runtime, photo picker, IndexedDB or device test verified. A host that blocks both scripts and data URLs may still prevent the file from displaying; cannot guarantee file-preview compatibility. HEIC upload is not supported by the pilot. Source images and compressed previews are kept separate. No new assets or change to UI design direction, closet schema, matching scope or shop logic.
 
## How to diagnose
1. Open the separate ordinary JPG sample on mobile: if it shows, phone can render the artwork as a regular image.
2. Try the new standalone HTML; note if the static preview appears, if controls work, or if only text shows. Select Explore demo → Style → Mannequin and then Layout; sample mode should start from tee, denim and runner.
3. Report iPhone model, browser or file-preview context, status text, and screenshot of blank region. If only My closet has swatches, add a real photo or choose a compatible illustrated equivalent; actual inventory starts empty.
4. If mobile still fails, do not create more art or digitize entire wardrobe. Test actual browser execution on a stable private origin; file preview is not equivalent to a browser. Preserve privacy; never publicly host personalized files or closet data without explicit approval.
5. Once running, add three own pieces, reload, and export backup. If changing origin or file, export old data first and restore; never assume automatic storage sharing.
 
## Retain root project
Current HTML in prototype/closet-v0101/; previous v0.10 pilot retained. Source files and tests are in the same directory. Run build_mobile_previews.cjs via Node with @napi-rs/canvas, then build.py; test.cjs and backup-test.cjs. Gate A still open; user visual review of cap/collar/cuffs remains pending.
