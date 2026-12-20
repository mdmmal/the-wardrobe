# Phase 2 — optional local smart photo preparation candidate

## Scope and acceptance boundary

The last owner trial remains the published private v5 release, befdda3a25abdce9827e. The prior research (docs/80) isolated a shirt on a private screenshot excerpt, but had no application integration. This checkpoint integrates that exact pinned foreground approach into the actual photo editor. It is not a garment classifier, not precise type/brand/model/colorway recognition, and never assigns mannequin artwork. No live site or owner closet has been changed.

The ordinary developer/default build has no downloadable model and no smart controls. The explicit candidate build `WARDROBE_VISION_PACK=1 python3 app/build.py` requires the pinned development dependency and exact downloaded weights from docs/80. It creates a 19,514,095-byte static model pack separate from seven shell files. Binary payloads remain untracked; no private photographs, backups or screenshots are used in the repository.

## Product behavior

* In Prepare photo, the user explicitly downloads the local model once. The shell works without it. A separate, immutable content-digest-derived same-origin path and cache namespace store only the precise static model/worker/runtime/preview files. The service worker verifies each resource against the compiled SHA-256 map before accepting it, including verifying weights within the inference worker. Failure clears the partial pack. Missing or corrupt files do not trigger silent fetch on inference; manual framing remains available. Model removal is separate from wardrobe storage.
* Smart crop analyzes the full rotated original, proposes a reversible trim, and leaves edits unsaved. Smart background removal uses the full rotated original rather than running repeatedly on cropped pixels. It renders a bounded aspect-correct preview, initially showing removed pixels in pink. The user must show the cutout before selecting Use framing, then explicitly Save piece. Keep background restores prior draft framing; cancel preserves previously accepted photo. The original remains byte-exact.
* The foreground job runs in a single-threaded separate WASM worker, with timeout/cancellation and cleanup. Transparent source input or clipped/ambiguous predicted foreground may refuse. No digital confidence claim is made. A photo is not passed to a network fetch or service-worker download message.
* Learned derivative geometry has distinct provenance `u2netp-309c8469-v1`. New sticky local record compatibility marker **5** (not a database schema bump), JSON wrapper `wardrobe-local-backup-vision-v1` and compact manifest version 3 preserve exact photos/history and fence old readers. Prior plain (including historical contrast) formats remain unchanged. Newer readers reject mislabeled learned backups; old exact deployed-v5 source readers reject the new marker and both new backup wrappers. Older app cannot be used against a protected record. Never advise uninstall/reset to downgrade.

## Evidence

Local candidate shell build `f1a41d542338dc53486f`, model pack `7c0f8ff4a8c6ceb699e674d80a5528dcbed5b1e632df18290ffc70abfb9ffb10`. Native alternate Chromium 152 Linux, 390×844 mobile viewport, a disposable loopback origin and synthetic art composites:
1. No model requests before explicit download.
2. Corrupt weight response rejects; partial cache removed; normal editor works.
3. Close page, disable network transport, reopen shell from worker in new page; model ready from cache with no pre-existing inference session.
4. Actual cold-page offline worker inference proposes crop and undo restores exact draft.
5. Actual smart cutout review, apply and save, native marker 5, exact original SHA and native JSON/compact restored derivative hashes.
6. Clipped garment refusal preserves prior framing.
7. Cancel real worker startup, terminate, no late reopen/commit.
8. Remove model while offline, saved prepared photo and one garment remain.
9. Loopback-only GET transport, no inference model requests over network when offline and no uncaught page errors.

Evidence `app/qa/evidence/2026-12-20-vision-native-chromium152.json`; `node app/vision-record-test.cjs /path/to/exact-v5-source` checked parent deploy-source c0f59cd387e50d55ed389f8804a4170154ecbe9b (prior research commit adds no production differences); no owner data. Default source suite 35/35 commands, 142 PASS lines; full alternate Chromium regression 11/11 scenarios, 389 checks (default no-pack QA build 3f85c1389e675e8481a1), separate evidence `app/qa/evidence/2026-12-20-vision-integration-regression-chromium152.json`. Exact pinned v5 prior seven files were independently hash-checked against the published v5 evidence, then used in a native upgrade rehearsal. A synthetic prepared garment and saved/worn history survived activation byte-for-byte; actual smart cutout save promoted marker 5 while preserving the original, other two garments and history. The exact old v5 reader intentionally staged on the disposable origin refused native load and save without resetting; exact forward candidate recovered the protected record. 4/4 groups, `app/qa/evidence/2026-12-20-vision-v5-upgrade-chromium152.json`. A second opt-in build compared byte-for-byte equal across the whole candidate directory. No WebKit, physical iPhone, browser-process restart or real full-resolution photograph testing of this integrated candidate.

Reproduce: run the default `npm test` and `node app/browser-runner.cjs --chromium-executable=/path/to/chromium` first; then `WARDROBE_VISION_PACK=1 python3 app/build.py`, `node app/vision-native-test.cjs --chromium-executable=/path/to/chromium`, and `node app/vision-upgrade-test.cjs /path/to/exact-v5-seven-files app/dist/release --chromium-executable=/path/to/chromium`.

## Release gate (unpublished)

This is a usable local candidate, not an authorized distribution. Before publishing, complete the third-party distribution notices/license review for the pinned runtime/model (including their embedded dependencies), verify Site support for versioned nested static paths, WASM/ES module content types and file/total-size limits at an isolated test origin. Exact native v5 recovery/upgrade is already rehearsed locally. Verify the candidate from clean inputs and retain the currently deployed exact release for controlled recovery; old readers must not open a marker-5 record. Prepare the owner-authorized private update at the existing origin only after these gates. No reliance on a paid API or private photo upload.

On iPhone, start with the same shirt, then 5–10 diverse garments; measure model download, inference time, foreground loss, shadows/clutter and correction rate. Test standalone/Safari cold launch, airplane mode, memory/eviction, cancellation, original retention, backup/restore. Keep photos and model optional. Photo-derived semantic recognition remains a separate research requirement; do not reuse the inadequate silhouette-only ranking as production identification.
