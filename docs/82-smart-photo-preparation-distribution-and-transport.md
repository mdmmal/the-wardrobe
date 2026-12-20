# Phase 2 / 8 — model notices and static transport preflight

## Distribution boundary

The exact v5 owner-private Site remains unchanged. The optional local candidate has
not been uploaded to any Site. No model, runtime binary, private photo, backup, or
QA deployment has been added to GitHub. This checkpoint prepares the distribution
notices and checks transport locally; **neither legal clearance for commercial
use nor actual hosted-static compatibility is claimed**.

Model evidence:
- Original U2NET authors' [license](https://github.com/xuebinqin/U-2-Net/blob/master/LICENSE)
  and [maintainer clarification](https://github.com/xuebinqin/U-2-Net/issues/208)
  explicitly cover upstream released models under Apache-2.0, and identify DUTS
  as the source training dataset. The [dataset page](https://saliencydetection.net/duts/)
  reserves rights; no dataset images are included.
- Exact unchanged 4,574,861-byte rembg release asset
  [u2netp.onnx](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx)
  is documented in rembg's [session source](https://github.com/danielgatis/rembg/blob/main/rembg/sessions/u2netp.py).
  The [nfa04](https://huggingface.co/nfa04/u2netp-onnx) and
  [edgetools](https://huggingface.co/edgetools/u2netp) model cards identify **the
  exact same SHA-256** and attribute Apache-2.0 to the upstream weights. Mirrors
  are corroboration, not independent authority to grant licenses. The precise
  historical conversion record for this rembg file remains unverified.
  The unresolved browser-side [commercial-use question](https://github.com/xuebinqin/U-2-Net/issues/409)
  and [provenance question about the larger, different model](https://github.com/danielgatis/rembg/issues/837)
  do not revoke upstream permission, but do not provide additional clearance.
  This owner's noncommercial private project is materially different from
  commercial redistribution; retain the qualification and avoid public/commercial distribution.
- The MIT license for rembg code is reproduced alongside (not instead of) U2NET's
  license. ONNX Runtime Web v1.31.1's exact [MIT license](https://github.com/microsoft/onnxruntime/blob/v1.31.1/LICENSE)
  and full [upstream third-party notices](https://github.com/microsoft/onnxruntime/blob/v1.31.1/ThirdPartyNotices.txt)
  are copied byte-for-byte (Git blobs 48bc6bb4996ac924359e8e28b9ae88970e5ed3fc and
  75af6ad7e3db5c34e9ff923734ea49056c578d5f).
  U2NET and rembg license blobs are 261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64
  and efe94fb589c9801994f763754fad5c978fd39a14. The Web WASM JS source map for
  the selected entry lists ONNX Runtime Common and Web source only.
  Full official third-party notices are retained rather than narrowing
  them speculatively. This is not a legal opinion about training data.

The original four binary/runtime pins and source preprocessing are unchanged.
The opt-in pack build now refuses changed/missing license text and includes
one combined, integrity-checked NOTICE.txt with attribution and full licensing
text. The editor offers a model-license link when the pack is installed;
the service worker serves that verified notice as plain text even offline.
No model fetch occurs just by opening the editor. Default build still contains
no model and no download controls.

## Exact evidence

- New release **6d9f207d644d79948b73**, content-digest pack
  f2b3cf8b39e89f1082f340f9e2553c73c4e349864048028ffff18b3e19294fdb.
  Model pack 19,867,894 bytes (10 files, including 353,799-byte notice).
  Second opt-in build matches every release member byte-for-byte.
- Fresh 35/35 source commands / 142 PASS lines. Alternate native Chromium
  152.0.7977.0 on Linux: no-pack build c8dd36fbab620886626d / QA
  6b7cc487ce8b88611005, 11/11 scenarios, 389 checks. Default system Chromium
  launcher was missing its binary; explicit alternate executable succeeded.
- Candidate native 10/10 checks, including opening the actual full license
  from verified cache when origin transport is unavailable, plus all prior
  smart crop, cutout, cancellation, rollback/undo, persistence and privacy checks.
- Exact deployed v5-to-candidate active browser upgrade, learned record promotion,
  intentional old-reader refusal, and forward recovery: 4/4. Original photo,
  other items and both historical snapshots preserved byte-for-byte.
- Local-only publication-shaped tar: 18 files including the unchanged hosting
  manifest, 33,071,469 raw bytes, 17,473,808 compressed bytes. Unpacked member
  hashes match the exact candidate; no QA pages, extra paths, or private data.
  Largest file 14,848,852 bytes (WASM), smaller than Cloudflare's documented
  [25 MiB single static asset limit](https://developers.cloudflare.com/workers/platform/limits/).
  Current Site provider Cloudflare confirmed; owner-private custom policy and
  live version 5 unchanged. The [static header docs](https://developers.cloudflare.com/workers/static-assets/headers/)
  explain that Content-Type depends on upload metadata. **This is not proof
  of Sites' archive limit, nested path transport, actual MIME types, or
  authenticated delivery.** These require a separate owner-private synthetic
  transport-only test (no Wardrobe QA artifacts or model payload), or a
  specifically authorized validated release; do not modify the live site
  to perform an experiment. No new Site or deployment created here.

Evidence in app/qa/evidence/2026-12-20-vision-notices-*.json. Host transport,
physical iPhone cold offline inference, real mixed garment quality,
WebKit and owner acceptance remain pending. A successful local test does not
establish that real garment photo recognition (type, cut, model identity)
now works; the foreground feature deliberately does not classify garments.
