# Application milestone — reference catalog and schema 2
**December 18, 2026 · main source increment · not deployed**
This increment is the first app-side prerequisite for the independent mannequin integration. It does not promote any new art, alter the pose or change the independent art branch. Preserve Design 03 and the currently deployed V1.1 until browser/device verification and the next reviewable app milestone.

## Implemented
- `app/reference-catalog.json`: 84 stable reference cell IDs (T01–16, L01–16, B01–16, F01–16, S01–20), board/cell source, role, subtype, visual cut/material/palette, construction when specified, model target when specified. All 84 are **reference-only**. No inference about ownership or exact product identity. The auxiliary angled shoe board is archival, not extra runtime entries.
- `app/catalog.js`: single typed reference registry (version `reference-1`) plus explicit legacy illustrated-equivalent compatibility layer for the six original IDs (version `v09-prepared-1`); role-specific optional attributes, validation and stable keys. The 84 reference thumbnails are cropped from existing boards at build time (max 180 px), not regenerated, not pose-native. The old six remain the **only** supported equivalent mappings.
- Quick add still requires original photo, category and primary color (existing records without photos may be edited). Optional type, filtered visual reference picker, fit/occasion and contextual construction fields can be skipped. Shoes can record actual model name and actual colorway as owner-entered text, not verified branded colorway data. Selected reference is explicit; selecting it can confirm subtype but does not autofill actual color, cut, material or model. Original-photo Layout never uses these reference tiles to substitute for an owned photo. An item with no visual match remains usable manually.
- Reference and legacy equivalent mutually exclusive in this increment. Photo, category, color, cut or optional identity-detail edits unlink and require explicit re-selection; old snapshots are untouched. Name or occasion edits do not invalidate a confirmed shape. Type/details and reference names searchable. Advanced mapped/unmapped and facet filtering remain open. New reference can be removed or reselected without creating another owned garment.
- Added straight, tapered, baggy, oversized cuts and eight colors. The existing conservative matcher and shopping engine do not automatically assess these new unsupported cuts/colors; manual styling remains available. No new recommendation rules, accessory slots or look-level styling presentation state in this increment.

## Canonical data contract and compatibility
The IndexedDB name `wardrobe-v1-local`, object store `state`, envelope version 1 and revision semantics are unchanged. Canonical content now `schema:2` with the existing owned, saved and worn arrays. New optional item fields:
```json
{
  "details": {
    "subtype": "sneaker",
    "model": "Nike Air Force 1 Low",
    "colorway": "Custom red / white",
    "shoeHeight": "low"
  },
  "reference": {"id":"F05","version":"reference-1"},
  "asset": null
}
```
This is a schema fragment, not a claim of ownership. All actual photo blobs and existing primary fields remain independent. An optional explicit reference link identifies the archived design, **not** a registered asset/model geometry or approved palette. Runtime asset-pack/model version, geometry, approved regions and evidence will be added at Gate D only after agreement with art lead and verified import; no fake version or support. Existing exact legacy assets retain their IDs, matching role/color/cut and historical snapshot behavior.

Schema-1 content is validated with the frozen pilot validator before migration; schema-2 wrapper preserves data fields and checks both prior and expanded constraints. Read-only migration is in memory; a successful revision-checked write stores schema 2. Unknown/invalid schema or references fail loudly with no reset. Legacy schema-1 backup imports normalize to 2; new backups use schema 2, original photo byte preservation and prior limits. The older app cannot read schema 2; rollback after a successful write must use a pre-update compatible backup or reviewed migration, not blindly serve stale shell. Export before actual release and preserve a separate copy. Existing content version and original snapshots preserved; new edits persist stable ID and revised identity. No actual owner data touched.

## Evidence and outstanding gates
| Check | Result |
|---|---|
| Full `npm test` (design, pilot, app, catalog, worker) | PASS, exit 0 |
| Original eight legacy mannequin pixel regressions | PASS; maximum channel difference 2, zero pixels over 12 |
| Registry IDs, typed metadata, stale reference clearing, six legacy mappings, photo and snapshot preservation; matcher abstention | PASS, Node |
| Legacy schema-1 record validation and migration; schema-1/2 backup roundtrip; preserved historical records and original bytes; invalid inputs | PASS, synthetic Node fixtures |
| Generated bundle | PASS; 98 images total, 6,315,287-byte standalone HTML, release ID fb812411eb06d699a1e2 |
| Actual legacy IndexedDB/UI migration; expanded catalog interaction; previous live browser regression | NOT RUN: Playwright Chromium launch failed (`/usr/lib/chromium/chromium: not found`, executable absent). New reproducible `app/catalog-qa.js` and generated `catalog-qa.html` provided; not asserted passed. |
| Native iPhone/Safari, owner real pieces, accessibility and performance | NOT RUN |
| Expanded art import, reusable contacts, colorways | NOT IMPLEMENTED |
| Production publication | NOT PERFORMED; existing V1.1 unchanged |

Reproduce: `npm test`; serve `app/dist` on localhost and open `catalog-qa.html`, plus `qa.html`, `intake-qa.html`, `matcher-qa.html`, `shop-qa.html`, `looks-qa.html`, `mannequin-qa.html` and isolated PWA QA. Close/dispose each synthetic workspace. The catalog harness seeds a synthetic legacy raw IndexedDB record at revision 7, loads the bundled UI, attaches a reference, inspects persisted records, changes cut to invalidate reference, and verifies historical record and photo survival. It must actually pass before releasing schema 2. Node tests do not substitute for this device/browser gate.

## Next
Finish browser/legacy migration QA; then complete quick-intake refinements as evidenced by actual interaction. Implement canonical look-level styling state and distinct optional accessory roles (Gate C) independently from art. Review pinned art export and import only approved compatible cases (Gate D), preserve original legacy composition. Expand styling/shop logic and colorways afterward using actual owner wardrobe and approved masks. Do not deploy source until rollback and migration/device checks are complete.
