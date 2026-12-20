# Compact backup and capacity boundary

Status: implemented and synthetic desktop verified, not deployed. Parent source: `56f9c5a`. This decision supersedes the **QA-only** adoption status in docs/61, not the owner/device acceptance requirements. Keep docs/70 rollback rules.

## Decision

Retain the standard JSON export and legacy schema 1/2/3 restore. Offer an explicit compact export; the standard Export private backup action automatically selects compact when JSON would exceed the existing 100 MiB file cap. Both formats retain original, prepared and worn photo bytes and history. No resizing, cloud, compression, new IndexedDB object stores, automatic eviction, or art changes.

The production binary format is intentionally distinct from the QA experiment:

- `WRDBK001` (8 ASCII bytes), a big-endian unsigned 32-bit manifest length, and a 32-byte SHA-256 of the UTF-8 manifest (44-byte header).
- Manifest: `{format: "wardrobe-compact-backup", version: 1, exported, state, table}`. Schema 3 canonical state, same metadata, Blob positions replaced with `{photoRef: index}`. Table contains MIME, exact byte size and SHA-256 for each unique payload. Raw payloads follow in table order. Full file <=100 MiB, manifest <=8 MiB, record/reference and individual photo limits remain enforced.
- Same MIME, length, digest and byte-for-byte equality are needed for deduplication on export; no name, content-version, image similarity or hash alone merges photos. Distinct edits remain distinct. Checksums detect accidental corruption; they are not encryption or authenticity guarantees.
- Reader checks manifest, bounds, references, schema/domain, and all payload checksums before native photo decoding, validates prepared PNG dimensions and supports cancellation. Recognized corrupt compact files never fall back to JSON. Actual JSON readers and wrappers remain unchanged; old readers reject binary files. WebCrypto SHA-256 requires a secure browser context; an unavailable primitive fails closed.

## Write/rollback safety

Normal writes retain the inexpensive exact legacy estimate path. When a candidate exceeds the JSON cap, build a bounded compact file before accepting the change. Reject if neither format fits; preserve the pre-existing non-increasing legacy remediation exception only when the previous collection also fails both format limits. Such a previously oversized collection is **not** claimed exportable. Reaching capacity never silently removes photos or looks, and archive does not reclaim snapshot payloads.

A compact-dependent write sets sticky record compatibility marker **3** in the same revision-checked IndexedDB transaction as its data. Marker 2 for prepared photos remains unchanged; state schema stays 3, database version stays 1. Marker 3 never demotes, even after deletion, replacement or a smaller JSON-compatible collection. Old readers refuse it rather than allowing a collection they cannot safely export. A small compact backup imported into a JSON-compatible closet does not by itself require marker 3. Do not downgrade an existing protected database; recover using an updated compatible build. Backups are unencrypted and remain local. This is a file encoding saving, not proof of IndexedDB disk deduplication.

## Evidence

- Source: 31 isolated commands, 130 PASS lines, zero failures. Same exact prototype vectors also run against the actual runtime codec: malformed manifests/references, checksums, unknown format, boundary sizes, native decode, prepared dimensions, cancellation, historical bytes, legacy migration, maximum counts. Guard tests exercise both codecs and refusing a new unexportable candidate. Transaction fault and revision-conflict tests verify atomic sticky marker.
- Immediate prior main store blob `d78693925c6b44d14f3590ee4a692ce49270633d` verified against GitHub; its actual version-2 reader rejects a version-3 record. Pinned deployed v3 older-reader compatibility audit rerun as well. No real deployed downgrade.
- Fresh synthetic localhost Chromium 152.0.7977.0 alternate binary: 10/10 scenarios, 284 checks (61 Looks, 11 PWA). Actual UI and isolated real IndexedDB: three distinct multi-megabyte JPEGs, eight worn records, JSON estimate 109,289,208 bytes crosses cap, automatic compact export 9,115,699 bytes, all 27 original/history photo positions exact. Corrupted compact rejected before confirmation; replacement, restart and sticky marker verified. Optional compact and ordinary JSON both exercised. Native file input events simulated; not iPhone Files. QA build `292a890ac4b3ea19928d`; seven-file candidate `37dbf824e1ee215230db`. [Browser result](../app/qa/evidence/2026-12-19-compact-chromium152.json).
- Opt-in desktop Node/Canvas review, 20 distinct deterministic 2048×1536 JPEGs (~2.47 MiB), 20 saved and 20 worn, 160 exact photo references, 20 native decodes: closet-only JSON 65.84 MiB, logical JSON after history 526.75 MiB, actual compact 49.42 MiB. Guard 3.03 s, export 2.76 s, decode/verify 1.18 s, combined process peak 389 MiB; local measurements vary. [Capacity result](../app/qa/evidence/2026-12-19-compact-capacity.json), rerun with `node app/storage-capacity-review.cjs --compact`. Repeated history remains inexpensive in the exported file but the guard hashes Blob bytes when necessary; target-phone latency and actual browser disk quota are unverified.
- GitHub-hosted workflow billing remains blocked, alternate local Chromium only; WebKit and real garments/iPhone/Files/standalone performance remain open. No private Site update or art branch modification.

Next: preparation reopen/retry and image-resource lifetime fault audit, then sparse local outfit feedback for eventual Gate E owner trials. Continue device-independent work; do not mark real-world acceptance complete.
