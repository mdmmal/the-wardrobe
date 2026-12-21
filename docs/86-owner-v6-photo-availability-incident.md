# Owner v6 intake incident — release blocker (December 20, 2026)

The owner’s private iPhone trial on published v6 followed the earlier model delivery check. No private photos, screen captures, garment measurements, recovery data or personal backup are in the repository.

## Observed and not established

- Initial tee/jeans smart preparation was reported nearly instant; crop and reviewed transparent cutouts looked acceptable. Airplane-mode evidence supports jeans smart crop and color sampling, not conclusively off-network background removal.
- Multi-item photos and previously cropped photos expose two preparation limitations: full-original inference may ignore the current manual crop; the model can misclassify a low-contrast garment or refuse a separated pair. A reviewed mask incorrectly removed a substantial part of a garment. Color shortlist omitted the manually chosen denim family.
- At 6:52 and 6:53 PM all five photos were visible. At 6:55 PM, immediately after a normal metadata edit, all five cards displayed “Image unavailable” while their metadata remained. The owner confirmed switching Style and Closet did not recover them. An earlier restored single photo was also reported unavailable. This is a P0 availability/persistence failure: trial stopped, no deletion, reinstall or additional restore requested.
- The Style screen's no-match explanation explicitly names missing occasion tags. Intake labels these optional. This usability constraint is separate from the photo incident; revisit conservative eligibility after storage.
- The physical device has not been inspected using developer tools. The symptoms alone cannot distinguish durable byte loss, inaccessible browser backing files, stale object URLs, decoding failure or another WebKit/host issue. Recovery is unknown. Prior source/desktop successes do not override the owner failure.

## Defensive candidate (not a root-cause claim)

The previous save adapter accepted structurally valid Blob metadata without reading the backing bytes, then replaced the entire IndexedDB record. Fault tests show an unreadable unrelated original could commit; a short historical image read was not checked. A normal metadata edit also cloned all Blob wrappers, rebuilt projected objects and rotated all preview URLs.

The candidate clones metadata independently, retaining unchanged immutable Blob references; on load, readable database-backed photos are detached to independent byte-backed Blobs without mutating storage. Inaccessible old images retain their original references and metadata to permit inspection or an explicitly confirmed backup replacement. Before a write, every distinct retained Blob must be readable and its actual length must match its declaration. Unreadable/truncated data refuses the write before opening the replacement transaction. Exact byte/MIME dedup within each materialization limits repeated historical payloads. JSON and compact backup codecs refuse truncated photo reads; compact exports assemble the verified bytes rather than reusing a browser-backed source handle. No record marker, schema, database version, photo resampling, image recognition, privacy or hosted-origin changes.

This is a defense against the identified source gaps, not confirmation of the cause of the iPhone failure. The same format and atomic revision conflict fence remain. Byte-length checks are not an image-decoder integrity proof; target iPhone RAM/latency and durable read-back remain acceptance gates.

## Required before another owner trial

1. Synthetic failure tests: refuse bad unrelated image and preserve revision; require short-read failures in both export codecs. Native application regression: multiple cards decode, unchanged metadata edit preserves live URLs and every original, derivative and historical photo byte on independent DB read; tab navigation and reload work.
2. Run full source suite and native browser suite; distinguish alternate Chromium from absent WebKit. Do not publish until separately validated and owner authorizes the update.
3. Preserve the user's earlier private backup and camera-roll originals. A read-only export diagnostic to a separate file can help distinguish readable data from display failure; do not replace the prior known-good backup. Recovery must not silently erase records or require the owner to repeat their entire closet.
4. On the actual phone require multiple consecutive metadata edits, add and reopen, tab navigation, cold same-origin reopen and offline; check all five items and a locally verified separate backup. No device pass until these succeed. Then fix crop-local foreground, paired shoes/low-contrast safe review, blue-denim suggestion and optional-occasion recommendation ergonomics without forced outfits.

## Candidate evidence

- Failing-first fault injection: pre-candidate adapter committed an unreadable unrelated original despite valid Blob metadata; expected rejection failed. Candidate rejects both unreadable original and short historical photo before put, preserving revision. Backup length faults are also rejected.
- Full source: 35/35 commands, 143 PASS lines. Alternate local Chromium 158.0.8127.0 (explicit executable), full default build a9446c6dbd2259bc0aea: 11/11 scenarios, 393 checks, including four new eight-photo native decode/edit/durable byte/navigation assertions. Synthetic browser report: `app/qa/evidence/2026-12-20-photo-availability-candidate-chromium158.json`.
- This run is the default source build, not a newly packaged distribution of the optional model. Exact published v6-to-candidate upgrade, optional model candidate runtime, hosted CI, WebKit and real iPhone not run for this patch. Live v6 is unchanged; owner overall trial FAIL stands.
