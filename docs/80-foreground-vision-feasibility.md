# Phase 2 follow-up — local foreground vision feasibility

## Owner evidence, private v5

A real garment survived the owner's reinstall/backup recovery. The sampled-color UI returned Black as the closest color for the test shirt. Reference suggestions returned a different-color tee after explicit type/fit selection: that is metadata matching, not photo recognition. Both crop approaches and both background-removal approaches did not meet the owner's real-photo acceptance; manual framing and saving work. Camera alignment remains partially accepted. Only one real garment has been tested; the 5–10-garment trial is incomplete.

## Research decision

Keep the private production release unchanged. Evaluate a learned foreground model before integrating it, rather than making increasingly brittle border/contrast rules. U²-Net-small detects salient foreground, not garment semantics. Use its [upstream project and Apache-2.0 license](https://github.com/xuebinqin/U-2-Net), the [rembg ONNX release](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx), and the exact MIT-licensed [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) dependency pinned in the lab lockfile. See [runtime platform support](https://onnxruntime.ai/docs/get-started/with-javascript/web.html). Verify licensing/notices and the exact distribution pack before incorporating into a release.

Model bytes: 4,574,861; SHA-256: 309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8. Single-thread WASM runtime and two ESM files: 14,927,315 bytes. Combined raw model and runtime ~19.5 MB, excluding app code. Model inference runs locally; no paid inference or cloud photo upload, no remote runtime/CDN calls in the tested lab. The model and runtime binary are deliberately not committed or shipped by the app build.

The worker accepts a bounded image, checks exact weight digest and expected model interface, returns a guarded mask, and supports cancellation and timeout via worker termination. It refuses blank, edge-clipped, ambiguous/competing or unstable foregrounds; its output range check is NOT calibrated semantic confidence. Original aspect is restored and the proposed crop includes an outward margin. No automatic commit, original mutation, wardrobe data write, art mapping or application UI in this lab.

## Evidence

A private low-resolution excerpt of the owner's original test photo (from the supplied screenshot, not the raw camera file) was processed locally using the learned model: visually the shirt was isolated from surrounding floor and objects, and an outward-margin crop was proposed. This is a qualitative feasibility case, not a measured segmentation benchmark, and not an iPhone execution. No owner image, mask, preview, original image data, or backup is committed.

On five controlled illustration composites with known alpha truth, measured IoU was 98.0–99.6%, with foreground recall approximately 98.8–100%, and each crop proposal contained every known foreground pixel. Clipped-tee and empty textured-scene cases refused. Native Chromium 152 Linux with local WebAssembly showed ~2 seconds model inference on the lab machine, warm offline inference and cancellable worker behavior. The network allowlist checks all logged requests for local GETs; this is not cold offline cache validation or mobile memory/performance evidence. Synthetic illustrations are much easier than diverse physical garments.

Pixel-derived silhouette ranking used an aspect-preserving binary shape descriptor and mask overlap against a predeclared mixed-role subset of 21 reference cells. No input category, color, fit or name is used during ranking. Original index accepted 14/21 cells and top-1 correct broad role 4/5; all selected trousers were refused as too close-framed. Padding **trusted reference cells only** increased coverage to 20/21 and enabled successful denim ranking, but changed top-1 broad-role result to 3/5, top-3 to 5/5: both footwear cases ranked an accessory first. Two tee cases reuse the same geometry; the sample is small and queries are illustrations, not real photos. This experiment is not suitable to assign category, subtype, exact sneaker model or artwork automatically. A more discriminative photo-derived representation and broader independent real-photo evaluation are needed.

Evidence: `app/qa/evidence/2026-12-20-vision-lab-worker-chromium152.json`, `2026-12-20-vision-shape-before-padding.json`, `2026-12-20-vision-shape-padded.json`, `2026-12-20-vision-research-main-regression-chromium152.json`. Unchanged application regression: 34/34 source commands, 141 PASS lines, 11/11 browser scenarios / 389 checks. Seven deployed production candidate files remain byte-identical to v5. No WebKit or actual on-device model inference; no publication.

## Reproduce

From the project root with existing root QA dependencies installed:
```sh
npm ci --prefix app/vision-lab --ignore-scripts
node app/vision-lab/fetch-model.mjs
node app/vision-lab/browser-test.cjs --chromium-executable=/path/to/chromium
node app/vision-lab/visual-retrieval-test.cjs
```

## Next acceptance gate

1. Build optional versioned same-origin local model pack with pinned integrity, explicit download/size, cache audit and true cold offline startup; fail safely if unsupported, unavailable, evicted or cancelled. Benchmark on target iPhone Safari/standalone; preserve existing manual controls.
2. Integrate only after checking reviewable learned cutout/crop, native memory/cancellation, original retention, explicit persist and backup/recovery semantics. A learned cutout must have its own provenance and compatible reader/storage boundary, not be mislabeled as the old plain-border algorithm. Prove previous reader refusal if needed.
3. Obtain owner-authorized private release and repeat the real T-shirt plus diverse tops, trousers, layers, footwear and accessories with different fabrics/lighting/backgrounds. Measure correction rate, clipping, false foreground, time, and abstention.
4. Evaluate image-feature retrieval/classification separately with held-out real photographs and explicit confirmation/abstention. Existing tag matching remains honest and usable; no pretending foreground detection, shape ranking or tag matching is exact photo recognition.
