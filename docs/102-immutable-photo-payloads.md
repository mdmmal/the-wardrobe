# Immutable separate photo payload candidate (December 22, 2026)

## Decision

Implement the next storage increment from docs/101. The existing marker-6
single record rewrites all of its exact photo bytes on each metadata-only
edit. Marker 7 uses the existing IndexedDB database version 1 and object
store, with a sticky compatibility marker on the active wardrobe record.
The active manifest contains only ordered logical photo references and
descriptors (key, MIME, byte length, SHA-256); exact ArrayBuffers reside
under separate insert-only revision-scoped keys. No original or prepared
photo is resized or re-encoded; the logical Blob interface and both private
backup formats remain unchanged. No cloud, paid API or release changes.

- Opening, reading and auditing marker 1–6 records is read-only; only an
  explicit successful save or recovery promotes to marker 7. Older readers
  must refuse marker 7, including attempts to save or restore. Never demote.
- Select reusable payloads from the active verified manifest by exact
  MIME/length/digest and byte equality. Check every currently referenced
  payload before a write, even if the edit is about to remove its reference.
  Compare the same current manifest and bytes inside the revision-fenced
  write transaction. Add new payloads with add(), never put(), and publish
  the new manifest in that same transaction. A collision, quota exception,
  interruption or competing revision cannot partially replace the wardrobe.
- Read all manifest payloads within the same readonly transaction; validate
  key shape, reference bounds, MIME, lengths and SHA-256. Reject missing,
  malformed or changed bytes. Do not interpret a generic payload I/O error
  or malformed non-photo metadata as permission to recover.
- Recovery from positively identified photo integrity damage works for
  both markers 6 and 7. Preserve the old raw record or manifest atomically
  under the existing recovery key, and add fresh revision-scoped photo
  keys. Do not replace any old payload, even when restoring its original
  digest. Preserve all available old payloads, but do not claim missing
  bytes are recoverable without a backup. Preserve post-commit independent
  exact-byte readback and retained-session backup/paused-write safeguards.

## Measured result and limitations

In the same five-distinct-photo synthetic fixture as docs/101 (including
prepared and historical photos), 3,706 unique exact photo bytes are submitted
at initial migration. Twelve subsequent metadata-only saves across fresh
connections submit zero photo bytes, versus 44,472 logical photo payload
bytes across twelve marker-6 saves. A photo already present in history
reuses its key; a genuinely new photo inserts exactly its own bytes and
does not rewrite existing keys. The fixture logs submitted logical payload
bytes, not physical disk writes, memory, latency, browser quota or phone
performance. The adapter still reads and validates referenced photos and
may temporarily hold photo buffers; there is no claim of constant-time
edits or authoritative WebKit durability.

Full source suite: 44/44 commands, 181 PASS lines including the optional exact pinned reader; release build 521d3ba70786742fbec6. Source fault tests cover marker 1–6 explicit migration (including the exact
pinned marker-6 source blob 3971dca9318d9636a046f53056517c14d3c14ef5),
same-revision fault between preflight and write, duplicate-key collision,
missing/corrupt key, malformed metadata/key/reference, ordinary I/O error,
quota/add/put/abort/conflict, exact detached originals/derivatives/history,
and both guarded recovery and backup formats. Exact prior reader refuses
marker 7 load and save without a write. Native UI/upgrade probes updated
for separate-key snapshots; native intake asserts stable manifest keys on
metadata edit; native Looks QA stages recovery and a constructed marker-6
fixture forward migration (not an exact old native shell). Synthetic
storage fixtures are not recognition or photo-quality evidence.

No automatic garbage collection: unreferenced keys and quarantine entries
are retained, so repeated photo replacements or recoveries can consume
additional local quota. Removing an item or restoring a smaller backup
does not necessarily reclaim those bytes. This is a deliberate safety
tradeoff rather than permanent retention policy. Before release, measure
practical limits, then design an explicit separately reviewed retention
and deletion policy that protects every live and quarantined reference.
Do not delete old keys merely to fit a save. No recovery or forensic
guarantee after browser eviction or deletion.

## Acceptance boundary

Native Chromium and WebKit executables are absent in the managed environment;
the alternate system Chromium wrapper has no executable behind it. Prior
checkpoint hosted run 51236940922 concluded failure; no current native pass.
The existing physical phone trial remains failed. Do not publish or request
the owner to re-add garments before a successful staged native upgrade,
cold/offline and device-scale regression and protected iPhone acceptance.
The confirmed regular-length boxy tee and genuine-photo recognition
benchmark are unchanged. Next priority is native/device-scale validation
and bounded retention/cleanup policy, not another speculative storage format.
