# Personal Studio v0.10 (pilot)
Start with `Wardrobe-Personal-Studio-v0.10.html` in a regular desktop browser. It contains all runtime assets, no CDNs or API. Demo mode contains six generic samples; use My closet for your actual belongings. No owner garments are preloaded.
 
If file-origin storage is blocked, serve this directory locally (no upload): `python3 -m http.server 8765 --bind 127.0.0.1`. Open http://127.0.0.1:8765/Wardrobe-Personal-Studio-v0.10.html in the same browser/origin each time. Browser/device operation is not independently verified yet. Back up before switching origin/device; only one open editor tab is supported.
 
Sources: template.html, app.js, core.js, storage.js, build.py, build_thumbs.cjs, thumbs/, reference-pixels.json. Renderer imported unchanged from ../outfit-v09. Rebuild with `python3 build.py`; regenerate thumbnail crops with `node build_thumbs.cjs` (requires @napi-rs/canvas); run `node test.cjs` and `node backup-test.cjs`. Checks use Node and native canvas, not Safari/Chrome.
 
Read ../../docs/16-personal-studio-v010.md. The artwork remains v0.9 review-candidate; no approved new artwork or virtual try-on.
