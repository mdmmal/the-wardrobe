# Phase 8 (Gate H) — exact prior-release compatibility and rollback boundary
December 19, 2026 · Application track · Source candidate only, no publication

## Baselines and method

Main starting commit `5ef9b9476e5b94297ae34c9be124853bab84c53a` (docs/69). Prior private release version 3 was built from `665496c56d46ac51e45041bbbad4f6a8210bc519` (docs/47), not today's main. Reconstructed the required old app/prototype/design/board files in ignored local QA space: 78 existing files matched the pinned Git blob IDs, 33 historical files retrieved from that exact tree and verified by Git blob ID. Rebuilt with default no expanded artwork. Result **exactly matched** docs/47 production artifact build `41741e1e150cfb7ebd54`, index SHA-256 `7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49`, 12,825,605 bytes. The previously observed Mac QA browser build is a separate platform-specific artifact. This reconstruction is not a new authenticated hosted inspection.

## Observed data-loss boundary and correction

The deployed v3 reader predates photo preparation. With synthetic original and prepared PNGs in a live garment, saved snapshot and worn snapshot, its original schema-3 JSON backup reader **successfully returned all three records without the prepared-photo fields**; it kept the original photo bytes. The pinned v3 local record validator likewise accepted an unfenced current schema-3 envelope with the extension. An older export/restoration or edit could therefore discard preparation, not simply display it differently. The focused pre-fix assertion that a prepared record requires a compatibility fence failed (version 1 instead of 2).

Fix, without changing the schema-3 data layout, database name, IndexedDB structural version 1, storage key, original photographs, history or backup caps:

- Local record envelope compatibility version **1** remains for legacy-compatible data; first successful save/restore with a prepared view in live garments **or saved/worn history** writes envelope version **2** atomically with the record. The updated reader accepts both and refuses unknown versions. Historical pre-fence development records with prepared views remain readable; merely reading them does not write a migration. Their next successful write applies the fence. Once protected, an envelope stays version 2 even if all prepared views are explicitly removed. Old v3 cannot load or overwrite a protected record and does not reset it.
- New plain JSON exports retain the exact prior `wardrobe-local-backup` wrapper. New exports containing prepared photo views use `wardrobe-local-backup-prepared-v1` so the old reader rejects the file before silently dropping the extension. The JSON state schema, canonical shape, original/derivative bytes, verification and 100 MiB cap remain the same. The updated reader accepts both wrappers, including earlier development-era prepared JSON with the original wrapper. Such **already existing** unfenced files cannot be made safe by changing code in the older reader; restore them only in the updated app. Do not revert the format marker manually.
- Settings/export message explicitly says prepared-photo backups need the updated app. No binary QA backup adopted, no auto-deletion or data conversion. The sticky marker intentionally sacrifices direct rollback after a protected write. If the current record has no prepared views a new plain backup can be checked with a compatible reader separately; do not infer a safe in-place downgrade from a compatible file.

## Exact source and package checks
`node app/release-compat-test.cjs` is in the standard source suite. It verifies no load-time migration write, failed-write preservation of legacy envelope, atomic capability upgrade, old-marker current-reader compatibility, unknown version rejection, history-only capability detection, sticky fence, stale revision protection and exact original/derivative/history bytes. With the pinned previous checkout argument it additionally checks Git blob pins of v3's store, backup and core readers, reproduces the earlier unguarded data loss, verifies plain backup in both directions on the declared fixture, and confirms old reads/writes and prepared JSON restores are refused without altering the protected record. Synthetic staged transaction events, **not actual IndexedDB**, and native PNG geometry validation only. Browser intake QA now checks raw durable record version and ordinary backup QA checks the unchanged wrapper and notice; neither browser scenario executed here.

`node app/release-boundary-test.cjs <pinned-prior-checkout>` uses the actual generated prior/current worker and file bytes in shared simulated caches. Verified exact seven-file allowlists, digest maps, original shell hashes/identity, default empty expanded-art registry and exclusion of QA controls/store keys/compact prototype. Mixed install fails without deleting active old cache; exact new install leaves old cache until explicit simulated activation, current cold offline shell/icon hashes match; stale repair request rejected, damaged current shell refuses old network bytes then repairs with exact matching current bytes. Reverse staging tested without activating the old app against unknown data. Unrelated scopes, separate art and unrelated caches retained; query/auth, backup, external and non-GET requests not handled by shell cache. Browser worker scheduling/activation, transport and native CacheStorage are **not** simulated as proof of actual device behavior.

Current default source build `4067319ad85405c6d18d`, QA worker `c4a882a28ffb47f89c0a`, 13,059,485 static release bytes. Two consecutive default builds on this host matched all seven SHA-256 digests. No personal wardrobe/backup or expanded pack included. Do not publish the generated directory.

| File | SHA-256 |
|---|---|
| index.html and app-shell.txt | 8226f57709a9fbd80092a4380591223be58657c6db87d6cfcb32fcf941acfea5 |
| icon-180.png | b4637b347d49280c46b9ac214831df503c55c7116244beeaae8805a879f94ff2 |
| icon-192.png | 2823c9fbb5f001ffae38d8dba3e6a724de62d7f88b6bf39937104d4a6f466349 |
| icon-512.png | 49f71d0d56bcaefc7f9b834418cb36f3a040151429ebec848567a3206c710ce2 |
| manifest.webmanifest | f06f3b0e9ae09b4b8699c0cfa658e9b46648b89b418f42b92b0b3deaefbd8561 |
| sw.js | c33a34c1729e71a1d820c8776b8e5ed8eee0e1b158c7a9f969ec79e144a7b461 |

Reproduce on a normal development checkout:
```sh
npm test
# Detached historical checkout, not a reset of main.
git worktree add --detach /tmp/wardrobe-v3 665496c56d46ac51e45041bbbad4f6a8210bc519
(cd /tmp/wardrobe-v3 && npm install && python3 app/build.py)
# Both checkouts use default no WARDROBE_ART_PACKS.
node app/release-compat-test.cjs /tmp/wardrobe-v3
node app/release-boundary-test.cjs /tmp/wardrobe-v3
npm run test:browser
```
The exact archived index hash is reproduced on this host, not guaranteed across OS/codecs. Full source suite passed, current native Chromium runner 0/10 NOT RUN (executable unavailable, exit 2). See docs/47 for prior separate 10/10 pass. No live Site update, remote owner-data access or art merge.

## Safe update/recovery policy and next assignment

Gate H remains OPEN. To promote a new private release, verify the current native suite and actual authenticated iPhone, account for both Safari and Home Screen local stores, keep original photos independently and export a current usable private backup first. Keep the prior and newer private backup copies separately. Do not ask the owner to send them. Stable origin and owner-only audience must stay unchanged. After a protected record is written, recover with a **forward-compatible fixed build** supporting both markers, rather than blindly reverting to v3. If an older app reports unsupported record, do not reset or delete storage; reopen the compatible release. If a compatible reader is unavailable, preserve the existing storage and backup. Reverse staging in this audit does not authorize a live rollback or override owner/device gates.

Next: Phase 2 (Gate B) targeted intake edge-case audit—photo type/actual decode, orientation and safe failure/retry, keeping original bytes and explicit acceptance; fix reproducible problems only. Continue Phase 8 real native regression when available; owner clothes, actual iPhone and real taste/utility acceptance deferred, not waived. Review authentic art handoff only on its own versioned evidence. No production deployment.
