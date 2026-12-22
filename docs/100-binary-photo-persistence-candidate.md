# Photo persistence — binary record candidate (2026-12-22)

## Why

Owner v6 screenshots and the later real-time recording show that a metadata-only
fit/type edit can leave every closet photo unavailable while names and other
metadata remain. Tab navigation did not recover them. The actual iPhone
failure mechanism and whether those existing bytes remain recoverable are
still unknown. Previous in-memory detachment and fresh readback safeguards
are not a proven device fix (docs/86, 88, 99).

## Storage candidate

- Keep the existing origin, database `wardrobe-v1-local`, IndexedDB version 1,
  object store `state`, and key `wardrobe`. Do not create a replacement closet.
- All deliberate successful writes now use sticky **record compatibility
  marker 6** (not the previously published application v6). Metadata contains
  integer photo references into a single array of exact ArrayBuffer payloads,
  each with MIME and SHA-256. Store neither Blob handles nor object URLs for
  canonical photo slots. Deduplicate identical MIME/size/digest only after
  exact equality; original, prepared and saved/worn history slots resolve
  independently. No image resizing, recompression, uploads or paid API.
- Older markers 1–5 remain readable; opening, reading and auditing never
  migrate the record. Explicit saves validate retained bytes, build the new
  table before the put and use the existing revision conflict fence. No
  partial metadata/photo migration. Older readers reject marker 6.
- Decode to standard logical Blobs for UI and unchanged JSON/compact backup
  formats. Retain independently owned in-memory Blob identity on metadata
  edits, so the current session does not unnecessarily revoke photo URLs.
- Check table structure, reference bounds, MIME and byte limits, and exact
  digest on fresh reads. After a successful transaction compare every
  logical photo slot's MIME, length and exact bytes from an independent read.
  If verification fails, keep session copies, block further writes, and
  instruct the user to export a separate private backup. Do not claim a
  post-commit failure rolled back. A damaged marker-6 table fails closed on
  cold open (no reset or automatic replacement).
- This is intentionally a single-record incremental migration, not a
  per-photo object-store redesign. IndexedDB still rewrites the record on
  edits; SHA checks and structured cloning add I/O and memory costs.
  Browser quota, eviction, actual WebKit ArrayBuffer durability and maximum
  practical device library size remain unmeasured. A corrupt marker-6 cold
  record needs an explicit guarded recovery/import path; do not overwrite
  it with an automatic restore or advise reinstalling the app.

## Evidence and boundary

- Fault-injected transaction fixture: inspect raw table for no Blob handles;
  exact deduplication, all five old markers read without a migration write,
  deliberate write promotes to marker 6, independent cold reopen, read-only
  audit, quota and aborted writes, stale revision, corrupt bytes/ref/table,
  and session backup after an unverified commit.
- Twelve consecutive metadata-only edits on five distinct synthetic PNGs,
  fresh storage connections, all exact original/derivative/history bytes,
  live preview identity and unchanged backup round trip. Synthetic images
  are deliberately used here only to test storage, not garment recognition.
- The exact prior source file (git blob
  f2dfbd40b0dabfafeb2cca7421720b9820654b2f) refuses marker-6 load and write in
  optional pinned source test, with no durable change.
- Updated native intake/compatibility/learned/feedback/capacity QA assertions
  inspect raw bytes and the compatibility marker; historical pinned release
  baseline markers remain unchanged. Fixed an existing duplicate local variable
  declaration in intake QA and added a source-time syntax gate for native QA
  scripts so a browser-unavailable environment does not conceal parse errors.
  Native Chromium attempt **not run**:
  managed executable absent. No WebKit, physical iPhone, pinned published-v6
  upgrade, device capacity or real recovery acceptance.
- The previous genuine-photo recognition evidence and confirmed regular-length
  boxy black tee label (docs/99) remain authoritative; no recognition changes.

## Before release

1. Add/read-test guarded explicit private backup recovery on an integrity-failed
   cold record, with no destructive reset; assess whether independent immutable
   photo keys are necessary to avoid whole-record rewrite costs.
2. Obtain native Chromium and WebKit; run exact deployed-build forward migration,
   metadata-only edits, cold/offline reopening, navigation, backup round trips,
   stale-tab and integrity fault scenarios on disposable profiles.
3. Only then offer a protected device trial with existing private backup kept
   separately. Reproduce the five-piece sequence and verify all photos survive
   repeated edits, backgrounding, cold reopening and offline use. No publication
   or instruction to re-add garments before these gates.
