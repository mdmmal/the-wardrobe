# Wardrobe V1 — integrated MVP candidate
This is the new application source, not the historical Design 03 mockup or v0.10.1 pilot. The approved four-tab design is reused without changing existing artwork. The app starts in My closet.

Current work/verification is tracked in [STATUS.md](../STATUS.md); dated feature checkpoints below retain their original evidence scope.

## Run privately
From the repository root, with Python 3, Pillow, and Node 22+:
```sh
python3 -m pip install -r requirements.txt
npm ci
npm run build:app
npm test
python3 -m http.server 8765 --bind 127.0.0.1 --directory app/dist/release
```
Open http://127.0.0.1:8765/ in a normal browser on that computer. The generated `app/dist/release/` is the installable PWA shell; the legacy single-file dev bundle remains at `app/dist/index.html`. The release bundles fonts, artwork and scripts without external runtime services. Do not deploy these assets publicly. The owner-only [live release](https://the-wardrobe-v1.leantrout6.chatgpt.site) was published successfully; sign-in gate observed, authenticated production and device runtime not yet verified. On iPhone, open in Safari, sign in, Add to Home Screen as a web app, launch it online, and check Settings → Offline access. See [phone trial](../docs/29-v1-private-pwa-release.md). Do not use HTML file preview or assume Mac localhost is reachable by phone.

## Latest source-only features
- Still-photo validation checks actual JPEG/PNG/WebP bytes and dimensions before native decode (8 MiB/36 MP); unknown/generic MIME normalized without byte changes, HEIC/animated or damaged/mislabeled files declined, failed replacement keeps accepted photo and preparation. Current source/native Canvas tests pass; actual browser/iPhone pending. See [docs/71](../docs/71-photo-intake-format-and-decode-audit.md).
- Phase 8 rollback boundary: prepared views in current or historical items commit a sticky record-format marker (IndexedDB database stays version 1). Prepared-photo exports use a distinct JSON wrapper refused by older v3; plain backups retain the original format. The updated reader accepts both and earlier source-era JSON. Do not downgrade after prepared-photo writes; retain private pre-upgrade and latest backups. [docs/70](../docs/70-release-compatibility-and-rollback-boundary.md).
- Accessibility source pass: semantic focus restoration, modal tab order and close, labels, narrow control wrapping, five selected source contrast checks; real browser/320px/VoiceOver still unverified ([docs/60](../docs/60-accessibility-source-hardening.md)).
- Storage/backup: compatible chunked export, capacity contribution breakdown, validated exact-byte reuse, cancellable import and quota/abort/conflict guards; synthetic max-count/near-cap evidence, current browser/iPhone and restore memory open ([docs/59](../docs/59-storage-backup-resilience.md)).
- Independent art v0.5 handoff: metadata compatible, 25 selected parts and five exact native compositions mechanically verified; no active new art pack ([docs/58](../docs/58-art-v05-handoff-readiness.md)).
- Photo preparation: reproducible known-mask diagnostic scenes and conservative detached-clutter refusal; compare cutout against original. Difficult masks still fail; no real-photo accuracy claim ([docs/57](../docs/57-representative-photo-quality-diagnostics.md)).
- Add/edit garment → Guided photo: optional category outline, explicit camera permission and clean full-frame local JPEG review with Retake/Cancel/Use photo; direct native picker retained. No automatic save or inferred metadata; native browser/iPhone pending ([docs/56](../docs/56-guided-garment-capture.md)).
- Add/edit garment → Suggest references: metadata-guided review of up to three catalog shapes, with reasons, manual browse and conservative refusal. No model inferred from color, no automatic mannequin assignment ([docs/53](../docs/53-assisted-reference-matching.md)).
- Shop → Plan an order: session-local offers and retailer terms, default max two stores, strict one-store setting, variant-specific size/stock, independent shipping/discount/minimum/tax calculations, lock and same-store replacement. Manual offers only, USD, no external data or ownership mutation; refresh discards the draft ([docs/55](../docs/55-contextual-order-planning.md)).
- Full source suite pass. Current actual Chromium test NOT RUN (missing executable); earlier private Site v3 remains unchanged; real garments and iPhone pending.

## V1.1 mannequin restoration
- Explicit optional equivalent picker after category/color/fit. Original photo remains in Layout. Six exact templates only; confirm actual similarity rather than treating metadata as recognition. Changed photo/match metadata invalidates mapping.
- Runtime composition of prepared reusable v0.9 components using Canvas 2D; eight bounded supported tuples and pre-render fallback. Saved illustration view uses immutable snapshot equivalence. See [checkpoint](../docs/30-v11-mannequin-restoration.md).
- Local QA: serve `app/dist` and open `mannequin-qa.html`. Browser tests are synthetic and disposable; iPhone and production authenticated runtime not verified.

## Catalog and outfit construction (source only, not published)
- Browse 84 reference designs by type and record optional construction, model and colorway. Reference selection is not mannequin mapping; the six existing equivalents remain separate.
- Schema-1 and schema-2 data and backup migration to schema 3; legacy IndexedDB and actual UI synthetic Chromium tests passed (docs/47); actual owner migration and iPhone pending. Reproduce using `catalog-qa.html`; see [checkpoint](../docs/35-catalog-and-schema-v2.md).

- 13 independent outfit slots, explicit tuck, layer/accessory choices, locks, clear/undo, honest unsupported Layout fallback and saved/worn construction identity. Expanded styles are not assessed by the limited matcher. See [construction checkpoint](../docs/36-outfit-construction-schema-v3.md) and run `construction-qa.html` when actual browser QA is available.

## What works in this increment
- Real closet/exemplars separate; real data initializes and persists in its own IndexedDB database, `wardrobe-v1-local` v1. Never auto-import the pilot's database.
- Photo/category/color intake, optional cut and occasions and editable name; repeated capture, edit, availability, reversible archive, search and filtering. Failed writes preserve drafts; explicit stale-new-item refresh supports retry. Actual image blob, not a temporary URL, is saved. Use JPEG, PNG or WebP up to 8 MiB and 36 MP. HEIC is not supported.
- Rule-checked suggestions based only on owned available garments with explicit cut and occasion tags, limited conservative rules, multiple locks, honest abstention and manual slot swap. Sample combinations are separate session fixtures; original photo Layout and explicitly mapped pre-renders only. No runtime generation or fit prediction.
- Save, worn history, optional actual worn photo and remove/undo handlers use canonical local snapshots. Reuse explicitly resolves current available pieces without changing history. Current draft and selected workspace reset on reload.
- Settings: schema-3 JSON backup with schema-1/2 import compatibility (100 MiB maximum), fresh committed export, sequential photo verification, size budget, explicit whole-closet restore, repeated import/cancel and stale-write protection. Errors do not initialize an existing damaged store as empty. Backups are private and unencrypted; the app is not the sole copy of originals.
- Category-first shopping: 76 hypothetical reference specifications (legacy fallback) only when the actual owned wardrobe supports a potential occasion gap or optional addition; conservative abstention, duplicate restraint, original-photo complements, comparison, manual search phrase and copy. No retailer scanning, live price/stock or inferred fit.

Browser intake regression: run the generated `app/dist/intake-qa.html` locally to exercise the actual UI using an isolated QA-only database and synthetic PNG files. Clean up after the test. See [intake checkpoint](../docs/25-v1-closet-intake.md). The generated `matcher-qa.html` uses an isolated synthetic closet to test the integrated matcher; see [styling checkpoint](../docs/26-v1-owned-styling.md). The generated `shop-qa.html` exercises actual shopping UI on a separately isolated synthetic closet; see [shopping checkpoint](../docs/27-v1-owned-shopping.md). The generated `looks-qa.html` exercises actual save/worn/reuse/backup/restore and restart against a synthetic isolated database; see [history and resilience checkpoint](../docs/28-v1-history-and-resilience.md).

For isolated browser QA, separately serve `app/dist` rather than `app/dist/release` (e.g. port 8766). Use `pwa-qa.html` for synthetic offline preparation, diagnostics, and cleanup. Never deploy any of these QA controls.

## Architecture
- `build.py`: generates a standalone bundle from approved visual template, fonts and reference art, plus unchanged pilot core wrapped by the catalog and schema-3 construction model, and photo/backup utilities.
- `store.js`: versioned envelope, atomic transaction, revision check, open/blocked/error handling. Unknown schema needs an explicit migration instead of silent reset.
- `backup.js`: bounded schema-3 JSON codec with schema-1/2 import, canonical records, exact export-size estimate, sequential media validation and capacity guard.
- `matcher.js`: isolated owned-only bounded search and hard multi-slot locks; typed recipe evaluator with legacy fallback.
- `shop.js`: read-only counterfactual shopping engine using the shared typed recipe evaluator, deduplicated complement evidence, archived/unavailable duplicate restraint and found-piece checks.
- `construction.js`: look-level slot assignments, presentation, structural validation and bounded construction constraints; separate from owned garment types and renderer.
- `model.js`: separate example fixtures, UI state and draft interactions.
- `domain.js`: canonical record mapping, snapshot projection, persistent command boundary, temporary photo URLs.
- `ui.js`: approved visual shell adapted to real and sample workspaces. Owned writes commit before success feedback.
- `service-worker.js`, `pwa.js`, `pwa-test.cjs`: integrity-checked scoped static cache, readiness and waiting-update feedback, release and worker regressions. No wardrobe data is cached by the worker.
- `test.cjs`: Node tests; `browser-qa.js` generates `dist/qa.html` for synthetic, disposable browser storage tests. Browser QA never uses the owner's database.

## Before using real wardrobe data
Export private backups regularly; local browser data is not durable storage and can be removed. Backup includes original images and possible metadata, is not encrypted, and must not be committed or shared. Limits remain the pilot's 150 items, 100 saved, 100 worn and whole-record storage. Backup budget includes repeated original photos in history; writes that increase an oversized collection are blocked. Large photo-heavy collections and quota behavior have not been validated. Keep originals independently. Read [foundation checkpoint](../docs/24-v1-foundation.md) for evidence and next work. First actual iPhone photo-intake and persistence trial remains required.

## Expanded art-pack adapter (source only)

See [Gate D checkpoint and reproduction](../docs/37-art-pack-import.md). The default build activates no new art. Only a verified, explicitly owner-approved compiled subset can be opted in via WARDROBE_ART_PACKS. Original photos remain primary; explicit mapping, exact supported cases and base-color matching are required. New art loads on demand online or from an explicit verified offline pack. Actual browser and iPhone QA are pending.

## Typed style recipes (source only)

[Style engine checkpoint](../docs/38-style-recipe-engine.md). Owned-only deterministic recipe and palette ranking supports typed athletic, utility, rugby, linen and tailoring looks; advanced explicit styling stays unchanged except core unlocked swaps checked against it. Unknown core details and unsupported recipes abstain. New assessment provenance stays with the history. Shop uses the same recipe evaluator and expanded catalog candidates. Run `node app/style-rules-test.cjs` and the browser matcher/construction QA. Synthetic browser passed (docs/47); owner taste and iPhone pending.

## Expanded Shop (source only)

[Shopping checkpoint](../docs/39-shopping-gap-engine.md). Run `node app/shop-test.cjs` and the generated isolated `shop-qa.html`. No live retailer or checkout, no new art mapping, and all found items remain hypothetical until explicitly added through Closet. Synthetic browser passed (docs/47); iPhone remains pending.

## Offline artwork management (source only)

See [checkpoint and reproduction](../docs/40-offline-artwork-management.md). Settings → Illustration downloads: opt-in, versioned, integrity-checked static PNG download/resume/repair and explicit removal. Three retained versions; up to 32 MiB each. No write to closet or historical wardrobe mappings. Run `node app/art-offline-test.cjs` after build and the isolated `art-offline-qa/` browser harness via localhost. Actual approved pack/device tests remain pending; default build activates none.

## Consolidated regression checkpoint (source only)

[QA report and corrective changes](../docs/42-consolidated-app-regression.md). Run the full `npm test` or `node app/integration-test.cjs` after build. The workflow test executes actual UI handlers, page generation and canonical data functions using synthetic photos and simulated revisions; not actual browser/IndexedDB. Service worker checks exact cached bytes and recovery; actual synthetic offline launch on the corrected build verified (docs/47); device pending. Existing art download/native cases were rerun in the QA channel only.

## Browser release-validation runner

See [docs/43](../docs/43-browser-release-validation.md). On a local development machine, after installing the repository dependencies and Pillow: `npx playwright install chromium`, then `npm run test:browser`. Optionally use `npx playwright install webkit` and `npm run test:browser -- --webkit`. This executes ten isolated synthetic browser scenarios, including PWA offline history writes, cache repair and a staged update; JSON evidence is gitignored under `app/qa/local/`. Never deploy QA routes. Development host preflight was blocked by missing browser executables; the owner Mac full run later passed 10/10 including PWA (docs/47). Private candidate saved, not deployed; real iPhone trial pending. The infrastructure self-test in `npm test` is not browser acceptance.

## Photo preparation (source only)
Optional Crop & rotate creates a bounded local prepared PNG while preserving the original upload. Compare before/after; Use original or adjust later. Framed previews appear in owned Layout and closet; no automatic segmentation, recognition or recolor. Backups include both photos and immutable history; do not downgrade/re-export with an older build after saving framing. See [implementation and QA](../docs/49-reversible-photo-preparation.md).

## Plain-background cutout (source only)
In the photo preparation sheet, try plain background removal and inspect the cutout on a contrasting checkerboard. This bounded local heuristic declines ambiguous borders; it does not identify clothing and cannot guarantee complete fabric. Keep background, Cancel or Use original at any time. Background mode is versioned in the saved derivative, not the original. See [docs/50](../docs/50-plain-background-cutout-and-capture-guides.md).

## Photo color assistance (source only)
Sample a fabric patch in intake or review visible tones from a prepared cutout. Compare sampled swatch and nearby palette choices, confirm one or cancel. Only the existing primary color family is stored; no exact model, fabric or colorway prediction. See [docs/51](../docs/51-local-photo-color-assistance.md).

### Isolated backup feasibility (not production)
See [docs/61](../docs/61-compact-backup-feasibility.md) for the QA-only binary prototype, exact-photo/metadata tests and file-backed benchmark. `node app/qa/compact-backup-test.cjs` is part of the source suite; `node app/qa/compact-backup-review.cjs --isolated` optionally creates and removes temporary **synthetic only** fixtures. The binary format is not adopted. The JSON schema and cap remain unchanged; prepared-photo JSON has the explicit compatibility wrapper described in docs/70. Never use the prototype on owner data or as a substitute for supported exports.
