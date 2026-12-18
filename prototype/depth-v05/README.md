# Current approved single-tee visual experiment
Use Wardrobe-Depth-Test.html for interactive comparison. Open in a browser; full/sleeve and depth/flat options. The code has been syntax checked but live browser/device is pending (earlier Chromium executable unavailable).
- The owner approved its **corrected sleeve appearance** after viewing qa/cuff-comparison.png; this is isolated visual approval only.
- Exact historical source and mask manifest retained for reproducibility; depth-manifest.json status is original pre-approval metadata. The project-level current manifest is ../../spec/renderer-assets-v06.json.
- `node render.cjs` replays QA if @napi-rs/canvas is installed in the local development environment. HTML itself is self-contained and does not require Node or an AI API. Inspect the resulting images; no auto quality guarantee.
- Do not import the new assets into legacy ../style-pilot.html without integrating the native geometry and mask contract. See ../../docs/10-depth-aware-assets-v06.md and ../../docs/12-next-validation-and-handoff.md.
