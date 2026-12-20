# Phase 8 — current private recovery archive refresh

December 20, 2026 · Application source `2fb4d2460d0200d56e5b45f53bef4048c958d02f` · Prior private v3 source `665496c56d46ac51e45041bbbad4f6a8210bc519`. Archive/QA only: no runtime, data/schema, UI, art branch, artwork approval, site configuration or live deployment changes.

## Rebuilt, compared and tested

Read latest main, confirmed the previous milestone's remote tree, fetched the exact previously deployed v3 source as a read-only Git commit, and extracted clean source copies of both commits into private scratch. Pinned project dependencies already installed (Pillow 13.0.0, Playwright 1.62.1, @napi-rs/canvas 0.1.100); no paid or new dependencies. Node 24.24.0, one Linux host. Rebuilt prior from the clean source; prior index SHA-256 `7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49` matches the exact documented v3 release. Rebuilt current from a separate clean source tree and from the current repo via full source suite. All seven production files are byte-for-byte identical across both current builds. No expanded art environment/import or QA controls in production.

| Validation | Result |
|---|---|
| Exact prior build | 41741e1e150cfb7ebd54 |
| Current build | ca66f422e74fd23cf72e |
| QA build | 4800a8a5b7c2e93721d8 |
| Source commands / PASS lines | 34/34 / 136 |
| Old-reader compatibility and exact worker-boundary simulation | Passed |
| Full alternate Chromium 152.0.7977.0 | 11/11, 372 checks |
| Actual isolated exact v3/current native recovery rehearsal | 8/8 |
| Current production files independently rebuilt and byte-compared | 7/7 |
| Archive members independently reopened; exact production inputs | 17/17; 14 release files |

Native evidence reproduces mixed-shell integrity refusal, staged update isolation, read without migration write, offline protected feedback write, old-reader refusal without loss, forward recovery and sticky marker after clear. This was a fresh run on isolated localhost, not a live update, downgrade or owner device. [Native report](../app/qa/evidence/2026-12-20-recovery-refresh-native-chromium152.json) and [full Chromium report](../app/qa/evidence/2026-12-20-recovery-refresh-regression-chromium152.json). Hosted push run 50625583119 for the application source reports failure for source and both browsers; job steps absent and all three log requests returned 404. No passing hosted evidence, prior account billing blocker not shown resolved. Managed Chromium and WebKit executables absent; WebKit NOT RUN.

## Private package

The new archive contains only two separate seven-file static release directories, manifest with per-file SHA-256 and bytes, exact passing synthetic native evidence, and read-first recovery instructions. Independent ZIP readback checked exact member allowlist (no symlinks or duplicates), regular members, CRC, all 14 release file bytes, SHA-256 against manifest/native evidence, source commit identities, and recovery instructions. The two archives independently created with the two identical current inputs are byte-for-byte identical. Packager rejected six deliberate synthetic invalid cases: extra file, symlink, worker digest mismatch, evidence for mismatched bytes, failed evidence, attempted overwrite (preserved prior output). [Archive verification record](../app/qa/evidence/2026-12-20-recovery-refresh-archive.json).

- Archive bytes: **18,616,397**; SHA-256 `00635e7b6b3e4ada081281835da507c248e6cdd5bab3ea7fee775cf4ebc1e1b8`.
- Saved to owner's private Library as a new file; successful receipt size matches. Local exact bytes verified after saving. Saved Library bytes not downloaded a second time. No Library ID/link, archive or private data committed to public Git. Previous private checkpoint retained.
- No real wardrobe records, actual garment photos, database backups, credentials or unapproved artwork. Prior v3 is reference only, **never** an in-place rollback after protected writes. Preserve independent actual originals and private backups.

Reproduce as docs/74: use two clean exact source checkouts and pinned dependencies, unset WARDROBE_ART_PACKS, compare default production files, rerun full source suite, explicit Chromium if necessary, compatibility/boundary and native rehearsals; supply current source SHA and fresh exact passing evidence to tools/release-archive.py with a new private filename. Same-host equality is not cross-machine determinism or signed provenance.

## Next gate

The independent local candidate/recovery refresh is complete. Checklist 8.9 remains PART rather than claiming an authenticated release, and 8.10 remains PART for hosted/pinned browser and owner/device acceptance. The 73-item acceptance census is unchanged. No further speculative features to avoid the real device/owner/art gates. Next: with owner availability/explicit approval, a controlled private candidate trial (stable owner-only origin, existing records backed up, no premature publication), authenticated Safari/standalone, native picker and Files restore, airplane-mode writes, device performance/accessibility and 5–10 real garments, followed by real wardrobe utility and bounded artwork acceptance per docs/34 and docs/74. Do not downgrade protected records or replace the prior private Site v3 before authorized validation. The art branch remains independent.

### Concurrent test-only checkpoint reconciliation
During archive creation main advanced to `57d03e87adbb736f61b57fbe89394523b8b99974` with the art-history cache-recovery test and evidence (docs/77), no runtime changes. Preserved its updated tracker entries. Rebuilt that actual latest source via full source suite (34/34, 136 PASS lines), independently compared all seven default production files against the packaged candidate again (byte-identical), and reran [full alternate Chromium](../app/qa/evidence/2026-12-20-recovery-refresh-current-head-regression-chromium152.json) 11/11 / 372 checks. Existing exact native release rehearsal remains valid for the exact same bytes, not rerun a second time on the test-only head. Archive manifest correctly retains the source from which its candidate was created, 2fb4d24, and is not silently relabeled. No need to overwrite or resave the verified ZIP.
