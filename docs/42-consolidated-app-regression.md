# Consolidated application regression and corrective checkpoint

**Date:** December 18, 2026. Application/main only. Source and reproducible automated QA passed; not a new deployed release, real-device result or art approval.

## Why this increment

The catalog, construction, importer, typed Style engine, Shop engine and offline art manager have been built in separate milestones. Before adding more features, exercise the actual application command path as a single product and challenge integrity, historical identity, fallback and failure behavior. Keep the original mannequin and six visual equivalents unchanged. The art lead remains responsible for creating and visually evaluating pose-native assets and reusable contacts.

## Audit findings and changes

| Finding | Corrective implementation and verification |
|---|---|
| Shell readiness counted cache hits, including corrupt bytes; repair skipped them. A cache miss could return arbitrary host HTML or mixed-build bytes. | Verify SHA-256 of every allowed cached response before serving/status/repair. On a miss or corruption, fetch only the exact version-pinned artifact, verify and try to cache it. If unavailable or changed, navigation gets an explicit reconnect response (503), not stale/mixed HTML. A verified response still works if cache writing fails. Offline art and unrelated scopes remain untouched. Added tests for corrupt shell/icon, missing shell, wrong network bytes, offline recovery and exact repaired bytes. |
| An opaque base URI (e.g. about:blank) threw during art manager construction and could stop app initialization. | Resolve safely; only actual HTTP(S) origins may use secure artwork network/cache access. Test opaque, data and file URLs: no art request, no manager startup exception. This is not a guarantee that opaque previews support owned storage. |
| Legacy saved/worn snapshots could reuse one garment ID across different roles; projection could conflate identities. A malformed revision was silently removed by backup canonicalization. | Reject duplicate garment IDs in every historical snapshot (including schema-1/2 and schema-3 without explicit construction). Reject invalid supplied revision, not just discard it. Reject before media verification. Existing legitimate legacy backups remain supported. |
| Undo could restore old rule-checked evidence after occasion or garment revision changed; previous draft could now violate construction rules. | Do not undo across a changed occasion, unavailable/retyped garment or hard construction conflict. On metadata change, downgrade restored suggestion to manual if the old evidence key no longer matches. Hide prior draft Undo on new occasion, new recommendation, lock change or manual choice; explain stale Undo rather than silently act. |
| Worn view could remain selected after exact history identity stopped matching; toast Undo was a focusable background action while a modal was open. | Shared exact historical photo matcher used in owned view/projection/draft restore; when history no longer matches fall back to Layout. Original photo and historical snapshot remain unchanged. Include toast in modal inert set; source test verifies toggling, not native assistive technology behavior. |

No change to photo budget, data schema number, rule thresholds, renderer geometry, approved art manifest, brand/design, or deployed origin. Cache integrity on read adds hashing work; phone launch and repair time must be measured, not assumed. In rare cache loss during a staged update the old active worker may explicitly request reconnect until its exact build is available or updated; do not run mixed shell versions.

## Evidence and reproducibility

From repository root:

```sh
npm test
# after build; focused workflow:
node app/integration-test.cjs
# optional private compiled QA-only v0.3.0 pack from the existing art checkpoint:
node app/art-offline-test.cjs /path/to/qa-pack
```

- Full design, pilot, app build, catalog, construction, art metadata, offline, style and Shop suites passed after the corrections. The original eight prepared compositions still match original renderer within maximum two RGB channel levels. The default release still has no expanded approved artwork.
- New integrated test invokes actual UI action handlers and canonical application modules (Node VM), with 5 synthetic garments: white dress shirt, navy pleated wide trouser, brown penny loafer, brown belt and white sneaker. Exercises actual photo-intake handler with genuine small PNG fixture; explicit owner metadata; revisioned simulated commit; elevated casual suggestion locked on loafers; independent belt/full tuck; context-aware Undo; manual vs rule-checked history; unsupported illustration / Layout; modal toast inert; save and mark worn; actual worn-photo attachment callback with synthetic bytes; live garment edit with historical identity unchanged; historical reuse; a real supported hypothetical Accessory Shop target with owned complements; sample isolation; rejected write retaining form; precise backup/restore; archive and no-match. Assert malformed migration/backup input is rejected before verifying image content.
- Verification uses a stub photo verifier that checks exact fixture bytes and a stub revisioned store; it does **not** execute real image decoding, IndexedDB transaction semantics, browser layout, keyboard/VoiceOver or mobile file picker. HTML is generated by actual page functions and inspected; DOM interaction is not browser automation.
- Service-worker generated-source test uses simulated CacheStorage/fetch, actual SHA-256 and exact artifact bytes. It does not prove a physical offline browser or rollout.
- Independently reran existing compiled QA-only art package: 25 PNGs, 2,598,494 bytes, all four selected native cold-byte compositions identical to reference composition from disk (s02-tie-vneck-f09-black-penny; s07-belt-f05-af1-white; s07-belt-f09-black-penny; s08-socks-black-belt-f09-black-penny). Cache and network are simulated. This is the existing selected four-case checkpoint, not acceptance of newer branch work.
- Actual consolidated browser run **not run**: local Chromium executable unavailable; remote browser could not access the isolated local QA server (connection refused). No actual phone, VoiceOver, photo selector, IndexedDB migration, physical offline/update cycle or owner trial in this increment.

## Master tracker and next gate

Gates A/B/C/E/F: source integration checks stronger; current browser, owner and device evidence still pending. Gate D: import/QA adapter exists, no expanded pack approved. Gate G: recoloring waits for geometry/contact acceptance. Gate H: blocked on current end-to-end actual browser and target iPhone. Earlier V1 Chromium and private deployment evidence is historical only, not proof about this source revision.

App lead next: run generated isolated QA pages (catalog, construction, matcher, intake, shop, looks, mannequin, PWA and art-offline) in a reachable browser, validate upgrade against synthetic legacy IndexedDB and staged shell update/repair; resolve findings. Then stage an owner-only release and perform actual Safari/installed-PWA trial with 5–10 real garments, native picker, close/reopen, shoe anchor, swap/tuck, actual worn photo, one store target, backup and offline. Keep original photos separately; do not risk the owner's existing data or assume TLS warnings are safe. No deployment until a verified private stable-origin release candidate.

Art lead continues docs/41 on art/mannequin-integration: remaining footwear, reusable hem-to-shoe contacts, swaps on real silhouette families, remaining garments and material masks only after base fit. Deliver versioned export, supported cases, limitations, exact artwork and regression records. Do not modify active app or claim owner acceptance. App lead imports owner-accepted subset and tests it in the actual browser.
