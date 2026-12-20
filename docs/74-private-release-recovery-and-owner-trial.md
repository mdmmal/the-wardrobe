# Phase 8 — Exact private release recovery and owner-trial preparation
Status: release package ready for controlled validation, not published or owner-accepted.
Application source: edd8266e74cbd0591ba2ee50ac9e31a2eabecbb2. Prior private v3 source: 665496c56d46ac51e45041bbbad4f6a8210bc519. No modifications to the application's runtime, production Site or art branch in this increment.

## Native evidence: exact production shell, not a modified QA shell
The pinned v3 build 41741e1e150cfb7ebd54 exactly matched the previously documented index SHA-256 7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49. Current default build fb893a7e2b9ab1dc6672 (index SHA-256 f4d64fc27e1ee9e4e408c4514215b8c54a6063b55c752faf6e835df9e7aacc73) includes no expanded art pack, QA controls or private records. Both seven-file bundles passed digest and file allowlist checks. The current seven files matched a second default build byte for byte on the same host. Native browser test uses exact production bytes at a randomly assigned loopback-only origin in a new disposable Chromium profile; the synthetic database uses the production name only inside this isolated origin. Never run it against the owner's site, existing profile or a real closet.

Eight native checkpoints passed on explicit alternate Chromium 152.0.7977.0:
1. Prior v3 installs; three distinct synthetic photos and actual UI-created saved/worn history in IndexedDB.
2. Mixed old/new shell input causes actual new worker installation failure; old cache and full record survive.
3. Complete current bundle installs waiting; active and newly opened clients continue using the exact old worker shell.
4. Current activation after old clients close reads and displays native prior records without a migration write.
5. Cold offline current launch with independently blocked origin transport and explicit Wearable feedback commits sticky record marker 4; all prior item/history metadata and every photo hash unchanged.
6. Intentional old-worker activation **only in the disposable test** refuses marker 4 in the actual v3 UI and direct older load/save calls, preserving the exact raw record.
7. Forward recovery using the exact current bundle displays the original rating and preserves the full record.
8. Explicitly clearing feedback and cold reopening leaves marker 4 and all historical/garment bytes intact. No uncaught page errors.

Native report: [release rehearsal](../app/qa/evidence/2026-12-19-release-native-chromium152.json). In addition, the earlier source-stage v3 compatibility and exact worker boundary simulation passed, including prepared marker 2, compact-only marker 3 and sticky marker 4. The 33 source commands/135 PASS lines and full 10/10 Chromium synthetic regression/317 checks reran on identical app bytes ([regression](../app/qa/evidence/2026-12-19-release-regression-chromium152.json)). The eight exact-release checks are additional, not part of the ten named scenarios. No WebKit, hosted CI or actual iPhone; no live rollback, hosted release inspection or real data.

## Private archive and recovery procedure
A private static release ZIP was saved to the owner's Library (not committed or published). It contains two separate seven-file directories, a per-file SHA-256 manifest, synthetic native evidence and a read-first recovery guide. The prior directory is for reference only, NOT for in-place rollback after any protected write. There are no wardrobe records, photos of actual garments, backups, QA controls, unapproved art packs or credentials. Archive size: 18,612,601 bytes. SHA-256: dff74fabb5a4f3f4ad5ca0acd8eb97a9cce6cb411181c37f4b82162c60d2bd26. All 17 archive members were reopened and byte-compared; second archive with same inputs matched exactly. Library save succeeded and returned matching size; private link not recorded in public Git. Packager refused extra files, a symlink, worker digest mismatch, evidence for different bytes, and failed evidence. Archive hashes document bytes, not signed provenance or a guarantee of cross-platform build equality.

Reproduce locally in an ordinary Git checkout with pinned dependencies and no WARDROBE_ART_PACKS:
```sh
git worktree add --detach /tmp/wardrobe-v3 665496c56d46ac51e45041bbbad4f6a8210bc519
(cd /tmp/wardrobe-v3 && npm install && python3 app/build.py)
npm ci
npm test
node app/release-compat-test.cjs /tmp/wardrobe-v3
node app/release-boundary-test.cjs /tmp/wardrobe-v3
node app/release-native-test.cjs /tmp/wardrobe-v3
node app/browser-runner.cjs
python3 tools/release-archive.py --prior /tmp/wardrobe-v3/app/dist/release \
  --current app/dist/release --commit edd8266e74cbd0591ba2ee50ac9e31a2eabecbb2 \
  --evidence app/qa/local/release-native.json --output /tmp/wardrobe-private-new.zip
```
Use `--chromium-executable=/absolute/path` for an explicit alternate binary; label it accordingly. Use a new output filename, keep artifacts private. Archive inputs are pinned exact v3 and the current seven audited production files; the commit argument is the declared application-source SHA, not proof of Git authenticity. No automated publication; never host the archive or its parent or use the old bundle as recovery on the protected origin. A subsequent runtime change needs its own source SHA, build hashes and fresh evidence.

## Owner trial — deferred, not waived
Before any authorized update: confirm stable owner-only HTTPS origin/access and keep a private pre-update backup and independent originals if there are records. Verify the candidate with real Safari and installed Home Screen contexts (do not assume shared local storage). Close all app tabs/windows to allow staged activation. Reopen online and confirm Settings → Offline access, then test cold offline/airplane-mode writes, reconnect, export through Files and explicit restore of a known backup. Do not erase the previous origin or reinstall if storage is unsupported. Recover using a compatible fixed build rather than reverting to v3. **Do not deploy until authorized; no owner activity required during this checkpoint.**

When ready, add 5–10 real garments with contrasting backgrounds/categories; inspect crop/cutout, exact original retention, metadata/reference suggestions and honest unsupported art fallback. Record capture/picker and correction time; create/lock a shoe-first outfit, swap compatible pieces, save and wear with photo, compare Layout/Mannequin/Worn, rate ten genuine suggestions separately from actual wear, make a justified shopping/order decision, export and restore privately, test narrow reflow/text zoom/VoiceOver and device memory/performance. Use existing acceptance criteria in docs/34 and docs/73; report device, build, test result and issue, without sharing private records. Do not infer success from desktop evidence. Expanded art acceptance/colorway regions still depend on independent art work and owner approval.

Next independent checklist item: Phase 2, item 2.3, complete practical closet browsing facets via the existing approved UI. Do not redesign, add speculative recognition or wait on real garments to implement bounded metadata filters. All owner/device/art gates remain open as recorded in STATUS.md.
