# Explicit photo retention and safe cleanup — December 22, 2026

## Scope and decision

Continue Phase 8 after docs/102. This is a storage maintenance candidate,
not an intake/recognition change, deployed release, or proof of recovery
on the owner's iPhone. The existing owner failure remains P0. All photos
and metadata remain local; no paid API, automatic deletion, or uploads.

Keep the sticky marker-7 format, exact original/derivative/history bytes,
same DB version and unchanged backup formats. A save never collects old
payloads to make space. Add an explicit Settings & backup action **Review
unused photo storage** on a healthy marker-7 closet. Explain that a separate
private backup should be kept, show the number and logical byte size of old
copies eligible for removal and number of protected recovery records, and
offer removal only after this review. Cancel/close never deletes. No claim
that logical bytes equal actual reclaimable browser disk space.

## Safety policy

- Every active manifest entry is a root, including archived garments,
  originals, prepared images, saved/worn immutable snapshots and attached
  worn photos. Every valid quarantine manifest is a root even when a
  referenced payload is missing or damaged. Marker-6 quarantine entries
  retain their inline bytes. No recovery record is removed.
- Only recognized, separate payload keys from revisions strictly older
  than the current manifest and outside all roots are eligible. Current
  revision keys, unknown schemas/keys, ambiguous/malformed quarantine,
  failed reads and unsupported legacy active records are not collected.
  Unrecognized or malformed state stops the entire review.
- Enumeration stops safely beyond 10,000 keys or 32 quarantine records.
  A confirmed batch is capped at 64 copies and 64 MiB of logical payload;
  repeat only after another explicit review. These conservative limits
  are implementation choices, not measured physical device capacity.
- A read-only preflight verifies exact bytes, then the key scan and root
  checks occur in one transaction. The confirmation is an in-memory,
  single-use ticket. On confirmation, verify the active revision and bytes
  again, recompute the same candidate batch and recovery roots inside one
  write transaction, and delete only if the reviewed plan still matches.
  No metadata/revision write. A failed or interrupted delete aborts all
  deletions in the transaction. A fresh independent readback checks all
  retained photo positions; uncertainty pauses writes and advises export
  from the retained session. A successful cleanup does not prove future
  persistence or restore lost photos.

## Verification and remaining gates

Full source suite: 45/45 commands, 188 PASS lines including the pinned
marker-6 reader; candidate release build ab993d00f7d95e537edc.

Source tests use actual encoded synthetic PNG fixtures and deterministic
staged IDB events for archived/current originals, prepared and historical
photos, recovery roots including corrupt bytes, explicit ticket identity,
cancellation, stale revision, changed roots, unknown key/malformed
quarantine, failed scans, interrupted deletes/rollback, independent failed
readback and batch limits. The application action-handler regression also
covers review, cancellation, confirmation and warning state. These are not
native IDB or real-phone durability tests. Native Looks QA now includes
a review/cancel/confirm/reopen scenario after recovery and migration in a
disposable database, with independent assertions of unchanged manifest,
damaged recovery root, and retained photo bytes.

Previous hosted push run 51240077710 concluded failure. Managed Playwright
browsers remain unavailable; the alternate Chromium shell wrapper has no
underlying executable. No native acceptance or owner trial pass is claimed.
Do not publish yet. Next: native Chromium/WebKit exact build verification,
device-scale quota/cold/offline/upgrade tests, protected iPhone recovery
and persistence trial. Resume real-photo intake/attribute qualification and
optional-tag styling only after the P0 release gate is cleared.
