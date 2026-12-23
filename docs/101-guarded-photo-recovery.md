# Guarded photo recovery and storage write cost (December 22, 2026)

## Recovery candidate

Continue docs/100, not a diagnosis of the owner's published-v6 incident. Only a
known marker-6 record with a valid revision and positively identified photo
integrity failure (structure, reference or checksum) qualifies. Unknown
formats, missing records, generic read/crypto failures and healthy records
do not qualify. Opening the app, auditing or choosing a backup does not
mutate storage.

- On the recovery screen, explicitly choose a private JSON or compact backup.
  Use the existing bounded backup decoder, including photo and prepared-view
  validation. Show counts and require confirmation that the backup may be
  older than current data. Cancellation invalidates the staged ticket.
- Recheck damage and revision after validation, before encoding and before
  the atomic write. In one IndexedDB readwrite transaction, add the previous
  raw record under a revision-specific recovery key, then replace the active
  record with the verified backup at the next revision. A conflicting revision,
  duplicate recovery key, quota failure or interrupted transaction must leave
  the original record unchanged. Never clear the database or automatically
  delete a retained damaged record.
- After commit, independently read back all logical original, prepared and
  historical photos and compare exact bytes. On an unverified commit, hold
  the recovered session copies and pause writes. The session-backup action
  now actually exports those retained copies rather than trying to reload
  the damaged durable store; its filename is visibly distinct. Normal
  healthy export still reads durable storage.
- Recovery does not repair lost bytes from a damaged record. The backup must
  contain them. The retained old record is not a backup or guarantee against
  browser eviction, and requires additional local quota. Forensic retrieval
  and retention cleanup are not implemented. No private images or backups
  leave the device.

## Evidence

Full source suite 44/44 commands, 178 PASS lines; candidate build
4580affd3b14548ecf38. Fault-injected storage tests check JSON and compact
backup validation, cancelled/forged tickets, unknown and missing records,
atomic retention on quota/abort/duplicate/conflict, exact-byte restored
photos and history on fresh open, plus retained-session export after an
unverified commit. Actual UI handler tests exercise recovery and export.
A disposable native IndexedDB cold-recovery scenario is staged in looks QA.
Chromium NOT RUN (managed browser executable absent); WebKit, published-v6
upgrade and physical iPhone recovery remain unverified. This is not a
published fix, nor evidence that existing owner photos can now be recovered.

## Decide how to avoid whole-record rewrites

The marker-6 single-record design still submits its entire deduplicated photo
table on every metadata-only save. Instrumented synthetic fixture: twelve
successive edits each submit 3,706 photo payload bytes, 44,472 total logical
payload bytes. This is bytes submitted to the storage adapter, not measured
physical disk writes, latency or iPhone memory use. As an illustrative
larger library, 20 distinct 2.47 MiB images would represent approximately
49 MiB of image payload (before metadata), or approximately 494 MiB of
logical payload submitted across ten metadata edits if rewritten each time.

Recommend a separate immutable payload-key architecture within the existing
object store, with a new sticky marker that older readers refuse. Keep a
revision-fenced manifest of references and exact independently verified
payload keys; add new payloads and publish the manifest in one transaction.
Verify existing immutable payloads rather than rewriting them on a name or
fit edit. Promote only on explicit successful saves and preserve existing
backup semantics, original bytes and historical references. No automatic
deletion of referenced or quarantined bytes. Test migration, collision,
missing/corrupt payload, interrupted transaction, stale revision, exact
backup round trip and repeated metadata edits, followed by real native
and device-scale evidence. Do not introduce an unsafe cleanup or schema
downgrade to work around quota.

This architecture is the next candidate, not implemented in this checkpoint.
Do not release or ask the owner to re-add garments before native and
protected physical-device validation. Real-photo recognition evidence and
the confirmed regular-length boxy black tee label remain unchanged.
