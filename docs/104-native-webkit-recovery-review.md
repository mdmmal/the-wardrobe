# Native WebKit photo recovery review — December 22, 2026

## Actual defect corrected

Continuation of Phase 8 and docs/100–103, not a new release or proof that the
owner's v6 photos are recoverable. The guarded recovery path previously
verified corruption in a readonly transaction, then fenced the write by
revision alone. A same-revision repair queued just before the write could
therefore cause a newly healthy closet to be replaced with the selected
backup. A failing deterministic regression ("Missing expected rejection")
reproduced this before correction.

Recovery now compares the final verified-damaged raw snapshot with the
write transaction's own raw metadata AND referenced payload contents,
including missing entries and marker-6 inline ArrayBuffers, without
asynchronous digest work in the write transaction. It refuses changes,
ordinary reads that fail, unsupported structured values and excessive
nesting. Malformed payload descriptors never authorize arbitrary-key reads.
Only an unchanged supported damaged snapshot can be quarantined atomically
with a replacement. The sticky format, backup codecs, revision fence,
explicit confirmation, no automatic deletion and readback checks are
unchanged. This addresses a recovery race, not a proven root cause of the
owner's original v6 disappearance.

Source: full 45/45 commands, 190 PASS lines including exact pinned prior
marker-6 source, release build ebc9fa9784ec0f1b3a96. Tests include repair,
metadata mutation, payload-read error, marker-6 inline repair and no
replacement/quarantine on refusal. Native Looks QA also queues an actual
same-revision IDB repair immediately before recovery's write transaction:
the revised app refuses the backup replacement, preserves the repaired
bytes/revision, then passes a separately re-corrupted recovery, migration,
explicit cleanup and cold application reopen with exact history bytes.

## Actual Linux WebKit results

Official Playwright WebKit 26.5 downloaded from an alternate managed
mirror. Headless WPE launches with the host-dependency validation bypass;
missing GUI libraries are not installed. This is NOT desktop Safari or
iPhone WebKit, and does not measure physical disk durability. Every profile
and photo is synthetic; no production URL, real closet, owner backup,
paid service or public release was used. QA shell f146ea459e56c0a2cc06
corresponds to release ebc9fa9784ec0f1b3a96.

Initial ephemeral run: 7/11 scenarios passed. Catalog and construction
failed before the application opened the seeded legacy records, reporting
UnknownError: Error preparing Blob/File data to be stored in object store.
An independent minimal native probe (canvas PNG, detached Blob, each
repeated in a record, and ArrayBuffer) found all four Blob variants failing
in ephemeral mode while ArrayBuffer passed; all five passed in a newly
created persistent profile. This observes engine/context-specific Blob
storage behavior, NOT the cause of the owner incident.

Added an explicit `--persistent-profile` option: independently generated
temporary profile per scenario, no caller-supplied path, close and cleanup.
Diagnostic errors retain both message and stack. The default CI commands
and assertions are unchanged. Full persistent rerun:

| Scenario | Passed checks | Result |
| --- | ---: | --- |
| Foundation | 14 | PASS |
| Intake | — | FAIL (synthetic stream never live) |
| Catalog | 39 | PASS |
| Construction | 17 | PASS |
| Matcher | 39 | PASS |
| Shop | 36 | PASS |
| Looks and backup | 85 | PASS |
| Mannequin | 22 | PASS |
| Art offline | 9 | PASS |
| Accessibility | 27 | PASS |
| PWA | — | FAIL (cold offline navigation) |

9/11 complete scenarios and 288 passing assertions in complete scenarios.
Failed scenario partial checks are not added. The [full native report](../app/qa/evidence/2026-12-22-recovery-webkit-persistent.json)
preserves failures, counts and diagnostics.

The intake check passes early quality, crop, review, cancellation, guide
and denied-permission fallback assertions, but cannot reach live capture.
Independent DOM canvas-stream probe outside app camera logic: play
remains pending for 5 seconds, events waiting/stalled, video 0x0, ready
state 0, track live and stream active. The successful picker path does
not prove camera reliability. Next camera work should bound preview
attachment after permission, release tracks, report the failure and keep
picker as fallback; live capture still needs a functioning browser and
actual iPhone.

The PWA worker installs, controls the app and verifies every shell cache
entry. With both Playwright context offline and actual loopback transport
blocked, cold navigation fails with WebKit internal error before document
load. In a separate origin-only run, loopback genuinely rejects network
requests while navigator.onLine remains true. All 11 PWA assertions pass:
cold cached launch, three persisted items, offline Save/Wear, history after
restart, damaged cache detection and repair, offline damaged-shell
fallback, exact online recovery and staged update/activation. Explicit
`--origin-outage-only` requires `--webkit --persistent-profile --only=pwa`;
it never counts as a normal full gate, and keeps evidence separate.
[Focused native report](../app/qa/evidence/2026-12-22-pwa-webkit-origin-outage.json).
This supports the worker logic under real origin outage but does NOT
establish browser offline-mode or airplane-mode acceptance.

Reproduction on this host:
```sh
python3 app/build.py
PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 node app/browser-runner.cjs --webkit --persistent-profile
PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 node app/browser-runner.cjs --webkit --persistent-profile --only=pwa --origin-outage-only
```

## Release decision and next work

P0 remains OPEN. Full native gate failed; Chromium install failed and
hosted run 51242385907 returned failed jobs without usable step logs.
No actual v6-to-current iPhone migration, device quota/capacity, long-term
persistence, lost-photo recovery or airplane-mode trial is established.
Do not publish, reset, run cleanup on the owner closet or ask the owner
to re-add garments yet. Complete native current-build Chromium and
remaining WebKit/device validation, exact owner-release upgrade rehearsal
with synthetic records, and protected recovery/retention acceptance.
Then resume real-photo intake qualification followed by optional-tag
styling. No checklist item moved to DONE merely because synthetic tests
passed.
