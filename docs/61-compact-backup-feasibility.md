# Gate H — compact backup feasibility (isolated QA)
December 19, 2026 • Application baseline `18a2b894964cccacc415bb9c9e434ebe6ae36a26`. **No production backup format, schema, capacity, data model, UI, storage write path, art or release change.** This is a bounded response to the measured JSON capacity/restore memory issue in [docs/59](59-storage-backup-resilience.md), not a new feature promise.

## Decision and mechanism
A personally useful wardrobe can hit the current 100 MiB JSON export cap well before 150 garments / 100 saved / 100 worn. Snapshots legitimately retain exact historical photographs, but their base64 payloads are repeated. A binary container with a small bounded manifest and exact immutable image references can remove both repetition and base64 overhead without resizing, transcoding or modifying a photograph. The QA-only `app/qa/compact-backup.cjs` tests this alternative; it is excluded from the generated app and service worker. Existing production JSON encoder, decoder and write-budget checks remain authoritative. No database deduplication.

- Experimental magic `WRDBQ001`, fixed 44-byte header, 8 MiB max UTF-8 manifest, SHA-256 of exact manifest bytes, ordered image table with sizes/MIME/SHA-256 and concatenated original payload bytes. No compression library, zip extraction, network, dynamic execution or file path input. Format is **not** a committed public interoperability contract. SHA-256 detects accidental corruption/inconsistent records; it is not encryption, signature or defense against an attacker recomputing the manifest and checksums.
- Deduplicate only same MIME and exact bytes: SHA-256+size buckets with explicit byte comparison on repeated content; object identity cache only within one export. Each record retains independent canonical ID, metadata, original/derivative reference, item version, outfit identity/date/construction and worn photo. Restore reads bounded header/manifest and Blob slices, not an all-payload string, validates record shape/reference/limits before decoding, rejects unreferenced/duplicate table rows and requires exact payload layout, checks each digest, sequentially verifies images, checks prepared dimensions at every logical occurrence and allows cooperative cancellation. No write or candidate on failure. It returns domain records only, not a restore UI or storage commit.
- Compatibility dispatcher delegates recognized legacy JSON to unchanged `backup.js`; schema 1 (historical pilot encoder), 2 and 3 read and subsequent schema-3 JSON export round-trip on a small fixture. The older JSON reader **cannot read** the new binary file (tested expected failure). A compact state above the original JSON limit cannot be re-exported as legacy JSON or written via current `checkWrite`. Adopting a new budget/format would require dual-reader support, a tested rollback/legacy export plan with explicit limits, device performance and quota validation. Do not silently substitute compact for JSON, increase limits, or convert the owner's data. No authenticated runtime/physical device or owner data tested.

## Reproducible measurement
```sh
node app/qa/compact-backup-test.cjs
for profile in closet mixed growth; do
  for format in json compact; do
    node app/qa/compact-backup-review.cjs "$format" "$profile"
  done
done
node app/qa/compact-backup-review.cjs --isolated
npm test
node app/browser-runner.cjs
```
Each format/workload is deterministic, synthetic, generated from seeds (30 **distinct** textured JPEG originals, 1024×1024 Q90; 768×768 worn JPEGs; two normalized PNG photo views; edited original and view with untouched historical versions when history exists). Three workloads exercise no history, 8+8 histories, and 30+30 histories. Different IDs/metadata are never replaced simply because bytes repeat. Image patterns/size distributions are constructed test data, not measurements of real garment photography, iPhone captures, user habit or browser disk consumption. Node 24.24.0/Linux, @napi-rs/canvas for native image decoding. Table is a single reproducible run; timings and RSS are platform-dependent. No private records or persistent outputs; isolated benchmark creates only synthetic temporary files in an OS temp folder, removes on completion, and reads them using file-backed Blob slices in separate processes.

| Workload | Logical image occurrences | Distinct validated payloads | Legacy JSON bytes | QA compact bytes | Change vs JSON |
|---|---:|---:|---:|---:|---:|
| 30 garments, no history | 32 | 32 | 34,615,468 (33.0 MiB) | 25,966,343 (24.8 MiB) | -25.0% |
| 30 + 8 saved + 8 worn | 92 | 42 | 95,199,338 (90.8 MiB) | 30,744,819 (29.3 MiB) | -67.7% |
| 30 + 30 saved + 30 worn | 254 | 64 | 261,795,430 **estimated** (249.7 MiB), production encode refused | 41,502,446 (39.6 MiB) | -84.1% vs estimated; not a legacy restore comparison |

All successful encoder/decoder pairs independently SHA-256 each logical occurrence and compare complete canonical metadata; actual Canvas decodes every unique referenced payload. No-history saving is chiefly elimination of base64 overhead, not dedup; as snapshots repeat, exact-byte reuse drives larger savings. The growth test deliberately exceeds current production JSON budget and is strictly QA; it is not an achievable app capacity claim.

**Encode + restore** (separate format processes, high-water RSS including native synthetic image creation): mixed JSON 3,089 ms encode / 2,032 ms restore / 1,055 MiB peak, compact 496 ms / 731 ms / 579 MiB. Fixture generation alone peaks ~577–578 MiB, so these absolute peaks are contaminated by generation and not restore-only. Closet-only 697 vs 504 MiB combined; growth compact 756 MiB including 754 MiB fixture peak. Exact mixed file sizes above reproduced in separate file-backed experiment; exact canonical state and image hashes compared within each run.

**Fresh file-backed restore** (same input fixture, separate child processes; each 72 MiB baseline RSS; includes validation/native decode; no fixture creation):

| Format | File bytes | Restore ms | Peak process RSS | Unique image validations |
|---|---:|---:|---:|---:|
| Current JSON | 95,199,338 | 1,759 | 448 MiB | 42 |
| QA compact | 30,744,819 | 768 | 173 MiB | 42 |

This is ~61.4% lower total restore peak RSS and ~56% shorter measured restore time on this one Linux workload, not a Safari memory limit or guarantee. Exact 92 references and canonical metadata compared in both cases, no peak increase after logical-byte checks. Browser Blob slicing/IDB transaction behavior and target iPhone memory under near-limit binary restore remain unverified. Importing large distinct albums could still require substantial memory and storage; file size is not a physical quota. Table/hash overhead on many tiny images, low reuse and high-resolution photos is not fully characterized.

## Test evidence and next assignment
- Focused QA test passed, including 16 occurrence/6 distinct JPEG+PNG fixture, exact chronology/current/old versions, max record counts (150/100/100, 1,050 logical image references), legacy round trips, empty, unsupported format/schema, oversize manifest/file/individual image, invalid reference type/index/out-of-range, duplicate/unused entries, malformed canonical metadata, wrong prepared MIME/dimensions, checksum mismatches, truncation/trailing, valid checksum with undecodable image, missing verifier and abort before/during validation. The pilot JSON encoder is evaluated from its existing source; legacy schema 2 fixture is generated, not an owner backup. No actual browser database invocation. Production format intentionally remains unmodified.
- Complete source regression passed; current browser runner exit 2, 0/10 NOT RUN: required Playwright Chromium missing. `/usr/bin/chromium` is an unusable wrapper (target binary absent). No workaround involving weakened security, no browser/device success implied. Prior doc 47 desktop pass is historical and live private Site v3 remains unchanged.
- **Recommendation:** benchmark supports a candidate compact design, but do not make a new default backup format until native browser/device validation of file selection/download, memory, large distinct images, near-cap/rollback and safe dual-format UX; existing JSON reader and export must remain available for collections within its limits. Current private MVP trial must not be held up by speculative storage expansion. Next application assignment: current production-build release-input verification and browser regression when executable available; focus on actual defects and course-correct from owner garment/iPhone trial. Only revisit production compact integration behind an explicit verified migration/recovery plan when that evidence justifies it. Owner approval of art, actual garment matching/style/shop usefulness, actual iPhone and release remain deferred/not waived. No machine vision claim, art merge, paid service or deployment.
