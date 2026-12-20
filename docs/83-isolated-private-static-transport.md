# Phase 8 / 2 — isolated private static transport gate

This checkpoint concerns transport, not actual photo processing. The owner-private
Wardrobe release v5, its URL and all device-local records remain unchanged.
No Wardrobe source, release bundle, QA pages, reference photos, model weights,
third-party runtime binaries, owner backups or credentials were uploaded to the
probe. A separate owner-only Site was created specifically for this check,
with a generic diagnostic UI and generated non-personal fixtures. Both Sites
report the Cloudflare provider, custom access policy, one allowed user (owner),
no allowed groups. Existing Wardrobe remains version 5.

## Static delivery

A deterministic generator constructed 17 files matching the exact candidate
6d9f207d644d79948b73 size and path-shape distribution (including a 64-hex
version directory, nested ES modules, worker, notices, shell text, and
14,848,852-byte valid synthetic WebAssembly module). The 4,574,861-byte
synthetic ONNX-shaped payload is random bytes, intentionally not a trained
model or usable ONNX graph. The WASM exports a trivial answer = 42 and locally
executes in Node, so it can exercise native streaming and module delivery
without redistributing the inference runtime. Generator/source is in the
separate private diagnostic Site's source commit
803a71e8d7a9a9c71d22e715a89acb4b990c9454. No binary payload is committed to
this Wardrobe repository.

- Raw assets 33,071,363 bytes: same as release excluding hosting manifest.
- 18-file archive (17 assets + independent diagnostic Site manifest),
  17,620,612 compressed bytes, greater than current candidate archive
  17,473,808 bytes. Every compressed archive member was hash-checked
  against the generated fixture before deployment.
- Owner-private native Site publication succeeded at the isolated origin.
- Actual unauthenticated browser navigation visibly returned the ChatGPT
  sign-in gate. This is expected; no user credentials entered and no
  broader access allowed.
- Official Sites authenticated **service access**, scoped only to the
  diagnostic Site, returned HTTP 200 and exact SHA-256/byte length for
  16 non-HTML assets, including the large WASM and ONNX-shaped bytes.
  Explicit index.html returned 307 to same-origin /; the canonical root
  returned 200 with exact unmodified 6,588,648-byte HTML. All 17 files
  therefore reached the service client byte-for-byte on canonical paths.
- Observed MIME types: .mjs and .js text/javascript; .wasm application/wasm;
  .onnx application/octet-stream; .txt text/plain; manifest
  application/manifest+json; .png image/png; root text/html.
- Evidence: app/qa/evidence/2026-12-20-isolated-private-static-transport.json.
  No credential, personal URL, or owner identity recorded.

## Acceptance boundary and next action

The service-transport subgate **passes** for same-size synthetic files.
This is not proof that a browser with visitor cookies can run actual
U2NETP/ORT; service access does not represent visitor identity, browser
CSP/worker behavior, WebKit compatibility or iPhone memory and performance.

The diagnostic page offers a **Run transport checks** button that performs
16 real browser SHA-256/MIME/size fetches, nested ES module load, module
worker plus WASM streaming, two exact CacheStorage object checks (one group),
and a verified cache-only WASM response through its own service worker
(20 checks total). This uses a separate origin/cache and never creates or
reads a wardrobe record. Actual signed-in browser run remains **NOT RUN**
because the assistant cloud browser reached ChatGPT login. Ask owner to
run on iPhone Safari, using their existing ChatGPT session; no installation
or garment photographs required. Send the completed count and any failure
message. Keep the live app untouched. If signed-in transport checks pass,
prepare the owner-authorized release decision with exact v5 recovery and
the model provenance qualification from docs/82, then test real garments.
No change in source behavior or build IDs from docs/82 and no new app
regression run: those results apply to the unchanged app code.
