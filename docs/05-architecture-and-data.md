# 05 — Technical architecture and data contracts

## Architecture
Static mobile-first PWA: index.html, CSS, native ES modules, local versioned JSON, SVG/raster assets, service worker and web manifest. No framework or server required initially. Use HTTPS (or localhost for desktop development); opening an HTML file from Files is not equivalent to a properly installed offline PWA. GitHub Pages public repo is a candidate for free static hosting; host only public-safe code and assets. On iPhone use Safari's Add to Home Screen, test installed mode separately from browser. First download requires internet; offline only after successful cache initialization. Do not claim no hosting or policy limits forever.

Suggested repository structure (not implemented):
```
README.md              AGENTS.md
index.html             manifest.webmanifest
sw.js                  styles/app.css
src/app.js             src/state.js
src/db.js              src/backup.js
src/closet.js          src/engine.js
src/shopping.js        src/renderer/layout.js
src/renderer/body.js   src/renderer/transition.js
src/images.js          src/ai-handoff.js
knowledge/recipes.json knowledge/colors.json
knowledge/lessons.json assets/mannequin/
assets/garments/       assets/icons/
tests/                 docs/
```
Keep renderer, recommendation logic and database independent. Pure functions should take explicit state and data rather than reading DOM. UI updates via canonical state; no duplicate outfit state in each view. Keep dependencies small; use bundled local assets rather than runtime CDNs. Use semantic HTML, CSS grid, `transform` and opacity animations. DOM/CSS for Layout and controls; Canvas 2D is the current proven single-tee depth compositing approach, using native 992×1585 master and temporary rear/base/front buffers. Actual browser/device validation remains open. Do not assume generic z-index can handle all contacts. See docs/10 and spec/renderer-assets-v06.json. Web worker only if profiling shows slow processing. No live AI inference except optional locally tested photo segmentation.

## Local persistence
IndexedDB stores structured records and image Blobs. Use object stores: profile (single record); garments; images; outfitRevisions; wornEntries; references; candidates; feedback; preferences; metadata. Stable UUIDs; ISO timestamps UTC; schema version integer; indexes by category/status and outfit ID/date as needed. Cache Storage holds app shell and approved generic assets, not owner images; do not treat localStorage as image database. Keep user data separate from cached code. Database transactions must commit item plus references or roll back. Handle quota errors and report failed saves explicitly. On delete, archive garment by default, retain historical snapshots; purge orphan blobs only after reference checks and explicit confirmation. Avoid silent permanent deletion.

## Conceptual data contracts
Exact schema can be finalized after pilot; see seed JSON example. Unknown attributes null, not guessed. IDs stable, no personal photos in source repo.
| Record | Key fields |
|---|---|
| Profile | id, height, body measurements (value/unit/method/date), fit preferences, style family preferences, palette, budget, revision |
| Garment | id, name, category, archetypeId, variantId, primary/secondary colors, finish, material, fit, measurements, styleTags, visualWeight, occasionTags, status, available, photoIds, assetMapping, notes |
| Image | id, blob, mime, dimensions, role original/cutout/thumbnail/worn/reference, source, createdAt, crop metadata, provenance |
| OutfitRevision | id, outfitId, parentRevisionId, createdAt, item snapshots (IDs and display attributes), role, locked, variant and layer state, owner/candidate flags, recipe ID/version, explanation, rendering metadata |
| WornEntry | id, outfitRevisionId, date, occasion, imageIds, rating, fit notes, feedback |
| Candidate | id, proposed garment fields, price/currency/shipping/tax/unknowns, listing URL, condition, decision, createdAt |
| Reference | id, imageId or URL, owner tags, recipe mapping, notes, provenance, privacy |
| Archetype | id/version, garment roles, style tags, variants, flat asset, worn component assets, exact master/pose IDs, source dimensions/hash, placement, contact-zone front/rear masks, tested pair/triple compatibility, flat mapping, recolorability, approval status and rights metadata |
| Feedback | id, target type/ID, preference signal, reason, time, undo state |

An outfit revision references immutable snapshots of display fields and actual garment IDs. Changing closet metadata does not rewrite past worn photos or revision content. Render current outfit from latest revision; editing creates a new revision; worn entries reference exact revision. Preserve image references and asset version or label older illustration as unavailable if retired. For quick edits, keep draft in memory until save. Outfit matching and rendering consume the same role data; generic candidates never silently change owned status.

## Backup/restore
Versioned backup containing metadata manifest, structured records and all included image blobs. Prefer ZIP archive with JSON and image files using a small locally bundled licensed library, or JSON with base64 for small pilot (memory overhead; measure). No remote backup required. Manifest lists schema version, app version, timestamp, counts, byte lengths and optional SHA-256 checksums. Export privacy warning; user saves to Files or Mac. Prompt periodically after meaningful changes, not automatically sharing. Original photos may contain EXIF; strip via re-encoding by default or explicitly allow original with warning. Confirm export complete. Import: parse, validate allowed records and MIME/size, reject unsupported future version and dangerous paths if ZIP, verify relationships and checksums, stage before replacement, preserve prior backup, confirm destructive replace. On validation failure leave current data intact. Test restore in a fresh origin or database; do not assume persistence across browsers/devices/origin changes. Request persistent storage where supported, but treat response as non-guaranteed. Report usage estimate when available.

## Offline and updates
Service worker versioned app shell and selected asset manifest, cache only safe same-origin static files; use scoped relative paths for project subdirectory. Install fails visibly if required assets unavailable. Activate new version only with coherent resources; avoid deleting current app cache before new one ready. Never clear IndexedDB as part of update. Schema migrations forward, transactional, version-aware, with backup prior to major migration. Test cold offline reopen, partial cache failure and online update with saved wardrobe. Avoid caching external marketplace pages or relying on remote fonts/images. No fetch of private data in network requests. Source code is public if using free public Pages; not an access-control system. Device and browser access protect local data, not app-level encryption; optional encrypted export deferred. Use HTTPS, safe DOM text rendering, URL scheme allowlist (https/http for explicit links), restrict imports to known fields, no eval or untrusted SVG injection. Treat AI output and imported JSON as untrusted. Avoid logging measurements or photo contents to console or telemetry.

## AI handoff (optional)
Provide explicit 'Copy styling request' with selected wardrobe item summaries, style, measurements only if approved, occasion and user question. User pastes into ChatGPT and optionally attaches selected images. Return format proposed: JSON array of outfit role IDs, rationale, warnings, suggested candidate or tags; validate IDs and ownership on import; never execute instructions embedded in response. Manual copy/paste is the initial workflow. ChatGPT access and limits may change; no automatic API, no assumption subscription includes API. App remains useful without AI. Do not include private photos by default; owner explicitly chooses sharing.

## Performance targets (proposed, not measured)
On owner iPhone: interaction after local cache under ~200 ms for item swaps where assets decoded; smooth transition without visible clipping; cold reopen under ~3 seconds for reasonable inventory; render three outfits within ~1 second for 100 garments (bounded candidate generation); compression target roughly 1200px long-edge display copies and smaller thumbnails, adjust after visual tests. Use lazy decoding, avoid duplicating blob memory, revoke object URLs, cap oversized imports, avoid synchronous heavy work. Measure device and actual times; revise targets if needed rather than claiming them met. Optional segmentation model must not block basic operation.

## v0.2 optional data extensions
Add local shoppingMission (id, recipe/reference, locked roles, targets, found candidates, spend/unknown flags, status), targetArchetype (category, attributes, rationale, actual outfit references, alternates), discoveryResult (source, checkedAt, link, price and currency, availability/size unknown flags), and preference fields for comfort/effort and fourth family. Keep provider adapter separate, optional, network on explicit user search only, no secrets client-side, no private profile/photo sharing without explicit choice. No provider implemented. The single HTML pilot uses transient memory, not the production database.

## v0.6 renderer isolation
The current single-tee proof is separate from the app and v0.2 prototype. Keep both depth renderer and outfit engine independent: unknown visual compatibility triggers image fallback, not style rejection. Persist item/pose/asset variant IDs with outfit revisions; recreate masks on every state change. No automatic mask authoring, new poses or runtime image generation implemented.
