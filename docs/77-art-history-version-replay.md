# Phase 3 — exact historical artwork version replay

December 20, 2026 · Application lead · base `5a3cab4cc8c933bd4fbf1fe4bf355f006b4e9d82`. App main only; no art changes/merge, approval ledger, artwork import, owner records or deployment.

## Actual defect and correction

The previous app preserved exact historical garment links correctly and already refused to compose a missing version. However, the historical look detail silently omitted the "View saved illustration" control rather than explaining the missing exact illustration. The targeted browser test failed on the missing explanation after already passing old/new history, offline replay and codec checks ([pre-fix evidence](../app/qa/evidence/2026-12-20-art-history-before-fix.json)). Added a small conditional caption in the existing look-detail sheet only when historical art links exist but no exact illustration resolves. No new screen or new persisted field; no historical record is changed and no same-recipe version substitution is permitted. A never-supported combination also gets an honest exact-pieces explanation, not a claim that it once rendered. Ordinary unmapped looks and the approved legacy six behavior remain unchanged.

## Independently pinned artwork

Both source manifests were obtained through read-only Git fetch of exact commits; source SHA-256 and each selected part/master checksum and dimensions verified by the importer. Production registry rejects both compiled QA-channel versions. Neither is eligible for release.

| Pinned art export / commit | Selected exact cases | PNG files / bytes |
|---|---|---|
| v0.5.0 / `5b2a196ca271356bfd7d98258812c131156a1268` | `bottom-b09-f09-tuck-linen` | 7 / 1,995,399 |
| v0.6.0 / `b9971eab16dd079289d3e738f19f732c716f8e3f` | Same retained case + `top-t02-b09-f09-full_tuck` | 9 / 2,353,096 |

Independent art renderer and app native compositor match pixel-for-pixel on all three selected case/version instances. The retained recipe has the same native RGBA SHA-256 in both versions (`5d52b338583da1069e569de2bbb8b8506540678d3d62fe138008d551f131caa4`); this intentionally gives the version resolver an opportunity to incorrectly substitute newer art for a missing old version. Different immutable compiled pack IDs are asserted. The additional top case was verified natively only, not saved into history. All images are temporary; no artwork bytes added to main.

## Actual Chromium history workflow

[Opt-in native test](../app/art-history-native-test.cjs) injects only QA registry metadata in memory on a disposable loopback origin, with one unique QA database and actual Cache Storage/IndexedDB. Three synthetic distinct PNGs, canonical exact art links and the draft are set up programmatically. Save, Wear, worn photo attachment, per-piece explicit newer art-equivalent edit, Use these pieces again, saved/worn history opening and both format restore confirmations use the actual visible app controls. Exact storage fingerprints include SHA-256 of all current and historical original photos and the worn photo.

- Old Save and Wear create separate, full-tuck records with exact old pack ID, pose ID and asset version. The optional worn-photo file remains independent of the illustration.
- With both pack registries present, remap the current three pieces explicitly using the normal garment-edit flow. Reuse from old history announces changed pieces and opens a manual draft with the new mapping; the old records stay exactly intact. Saving the same garment IDs at the newer revisions creates a distinct saved look instead of deleting the old bookmark; Wear makes its own snapshot.
- Download both packs; fresh page, art transport blocked. All four old/new saved/worn records open with their exact pack/case keys. No art requests, writes, or substitution.
- Actual JSON and compact restore actions each preview without write, confirm with exactly one revision increment, then preserve every canonical field and original/history photo digest. After restart, old and new history still compose exact pinned art.
- With only new metadata present, old PNG cache still retained and identical recipe available in new metadata, old Saved/Worn detail shows the unavailable message, no illustration button or substituted rendering, and all original photos/worn photo, record revision, and history preserved.
- With both registries available but old cache explicitly removed and transport blocked, old detail requests only its exact version and fails closed; newer cached illustration still composes; no canonical writes or page errors.

Observed [final browser evidence](../app/qa/evidence/2026-12-20-art-history-chromium152.json): six check groups, ten actual historical runtime image comparisons (660×1055; same JPEG normalization of independent native golden). Worst mean channel error 0.11713 / 255; 0% pixels with any channel error >12 under fixed mean ≤1.5 and fraction ≤1.5% thresholds. Real Chromium 152.0.7977.0 explicit alternate executable, 390×844 viewport. Cache transport locally isolated, not physical disconnected iPhone/install test. Art network requests total 25 (two refused after deliberately removing old cache); cold-cache phase zero requests. JSON 19,168 bytes and compact 12,593 bytes for this tiny synthetic test fixture, not a capacity claim.

Reproduce after ordinary build with trusted exact source roots (each needs original sibling outfit-v09 master), never with owner data:
```sh
npm run build:app
NODE_PATH="$PWD/node_modules" node app/art-history-native-test.cjs \
  "$ART_V05" "$ART_V06" --chromium-executable=/absolute/path/to/chromium
npm test
node app/browser-runner.cjs --chromium-executable=/absolute/path/to/chromium
```

## Evidence boundary and next step

No general guarantee of every art combination, older unbundled art pack cannot be rendered even if its bytes survive locally until the exact approved registry is available, no new approved artwork, and no automatic history upgrade. Real device/owner approval, art contacts/fit and WebKit/hosted CI remain pending. Checklist 3.6 is source-complete with targeted native evidence and pending approved-pack/owner acceptance, not DONE; 4.7 and 8.2 retain their original gate requirements. Do not invent another feature or promote art to avoid required device/owner checks.

Full current source regression: 34/34 commands / 136 PASS lines; full alternate Chromium 152.0.7977.0 11/11 scenarios / 372 checks ([evidence](../app/qa/evidence/2026-12-20-art-history-regression-chromium152.json)). Exact prior v3/current seven-file production rehearsal 8/8 ([evidence](../app/qa/evidence/2026-12-20-art-history-release-native.json)), including mixed update refusal, activation, protected offline write, older reader refusal and forward recovery. Release `ca66f422e74fd23cf72e`; QA `4800a8a5b7c2e93721d8`. Existing private deployment remains unchanged. Next independent handoff: refresh the verified private candidate/recovery archive before any owner-authorized release (8.9); then owner/device evidence rather than speculative expansion.

## Follow-up — native cache integrity and exact recovery

After the historical detail correction at `2fb4d2460d0200d56e5b45f53bef4048c958d02f`, the same opt-in runner was extended, without runtime or schema changes. In actual Chromium Cache Storage we deliberately modified the last byte of **only the old pack's master PNG** while leaving its matching header/dimensions and the byte-identical new pack's cached master intact. Verification reports exactly one unavailable old file and the new pack remains ready. Blocked art transport makes the old historical frame explicitly unavailable; the valid new frame renders. The real Settings → Illustration downloads repair action fetches exactly one old version file. A fresh page with art transport refused again renders the old golden image without new art requests or record writes.

The test now also exercises the real Settings removal confirmation for the exact old pack rather than directly calling the cache manager. Current pack remains ready. After the old frame fails closed, reconnecting and downloading the old pack from Settings requests exactly its seven files, and a fresh art-transport-blocked page renders old Saved/Worn and new Saved history, with both cache sets verified and unchanged canonical data and original photo digests.

[Extended browser evidence](../app/qa/evidence/2026-12-20-art-history-cache-recovery-chromium152.json): eight check groups, 15 runtime golden comparisons, worst mean channel error 0.11713 / 255, 0% pixels with any channel error >12, zero page errors, 35 art requests across the entire test (four deliberately refused). The cold replay phases request zero artwork. This intentionally simulated corruption and transport refusal in actual native Cache Storage, not OS eviction or physical iPhone offline installation. The old approved registry must still be included for recovery; no promise of recovery for removed registry metadata. Existing acceptance boundaries and next assignment remain unchanged.

Full source suite re-run on identical corrected runtime: 34/34 commands; [full current browser regression](../app/qa/evidence/2026-12-20-art-history-cache-recovery-regression-chromium152.json) 11/11 scenarios / 372 checks, QA build 4800a8a5b7c2e93721d8. Prior exact v3/current release rehearsal on the unchanged shell remains 8/8, not rerun for this test-only follow-up.
