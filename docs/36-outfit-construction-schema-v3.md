# Application milestone — outfit construction and schema 3
**December 18, 2026 · main source increment · not deployed**
This is the app-side Gate C increment. The art branch remains independent; no new renderer, pose, contact geometry, asset layers or approval has been added. Gate A/B browser/owner verification remains open.

## What changed
- Closet still has five practical broad categories, with optional subtype. Outfit selections now have 13 explicit slots: required top, bottom, shoe; optional outer layer, mid-layer, other accessory, belt, tie, socks, eyewear, watch, bag and headwear. One garment per slot; no duplicate garment ID. Explicit knitwear/hoodie/cardigan/vest subtypes go to the mid-layer; jackets/overshirts/coats stay in the layer slot. Typed accessory subtypes map to their dedicated slot; untyped older records remain in their former generic slot. An explicitly typed cap uses headwear, whereas the old untyped cap remains a generic accessory for legacy compatibility.
- Style keeps the five compact primary controls, then a contextual **Style details** sheet for tuck and additional pieces. Only selected extra slots appear in the primary view. Tap to swap or lock independently, remove individually, or clear the draft with confirmation and Undo. Top presentation is explicitly not specified, untucked or full tuck. Removing the top resets its tuck with feedback; swapping a known cropped top into a fully tucked outfit is prevented rather than silently changing the choice. An updated garment category/subtype or availability removes only its invalid draft slot and associated lock, announces removal and preserves saved/worn history.
- Known drawstring, elastic and side-adjuster waistband metadata conflicts with a belt selection; reject an incompatible swap and explain why. Unspecified/other waistband may be manually combined but shows check-the-loops warning. Tie without a confirmed point or button-down collar prompts a manual check; two selected layers prompt a sleeve/shoulder-room check. These are deliberately limited construction checks, not fashion judgments or fit predictions. No universal collar/closure/accessory compatibility is claimed.
- Expanded Layout displays every selected item using original photos if available, or existing honest equivalent/missing-photo labeling. New unsupported styling falls back to Layout (explicit Mannequin tap still shows the unsupported state). The eight original art states remain supported; explicit untucked fits the original tee baseline, full tuck does not. No new art from the art branch is imported. Saved looks/Worn retain distinct representations and snapshots; an actual worn photo matches only the exact look revision and tuck.
- Matcher still evaluates the existing narrow five-slot rules. An expanded slot or explicit tuck makes the request manual/unsupported rather than discarding styling or pretending the extra pieces passed. An explicit Find outfit request can abstain; changing occasion while styling manually keeps the selection. Shop remains the previous conservative six-template behavior.

## Data contract
**Canonical content schema 3**, same IndexedDB name/object store/envelope version/revision semantics. The schema-1 and schema-2 validators run before lazy in-memory migration. Older items, photos, snapshot IDs, dates and historical content preserved as-is. Historical looks without a construction field derive slots from recorded subtype and legacy category at projection time, with tuck unspecified (no invented styling). First successful revision-checked write persists schema 3. New snapshot fragment:
```json
{
  "construction": {
    "version": 1,
    "tuck": "full",
    "slots": {
      "top": "shirt-id", "bottom": "trouser-id", "shoe": "shoe-id",
      "layer": "jacket-id", "accessory": null, "midlayer": "knit-id",
      "belt": "belt-id", "tie": "tie-id", "socks": "socks-id",
      "eyewear": null, "watch": "watch-id", "bag": null, "headwear": null
    }
  }
}
```
IDs refer to the look's immutable embedded owned garment copies, not a second inventory and not a shopping target. Validator checks all slots, exact type, required core roles, no duplicate or surplus piece, version, tuck and definite construction conflicts. Saved/worn identity includes selection by slot, tuck and garment content stamps; same garments with changed tuck become a different look. Reuse explicitly loads current versions and same presentation; missing or now incompatible records block full reuse instead of silently omitting them. Locks are current-draft intent, not historic outfit content. Draft remains session-only as before. Existing asset IDs remain intact, future pack/geometry/region version metadata awaits Gate D and approved art export. No speculative recoloring or fit prediction.

Backups export schema 3, import schema 1/2/3 and preserve actual photos and construction. A prior schema-2 shell cannot read schema-3 data. Do not blindly roll back to the older shell after a schema-3 write; before publication verify migration and keep a pre-update compatible private backup plus original photos. No user data was modified or published during this increment.

## Evidence
- Full `npm test` passed (approved design, frozen pilot, app, catalog, construction, service worker). All 8 prepared legacy compositions remain within max 2 RGB channel levels, zero pixels exceeding 12.
- Synthetic Node construction tests: full 13-slot snapshot; independent selections, core swap retains optional pieces and tuck, lock enforcement, no-match preservation, known waistband and cropped top rejection, unknown waistband feedback, clear/undo, unavailable lock cleanup, history/reuse and distinct tuck keys; invalid slot, duplicate ID, wrong type/version and invalid presentation fail; schema-2 record and backup migration and exact original photo bytes; HTML markup test includes all selected tiles and no unsupported mannequin output.
- Generated shell continues to embed 98 images; no new runtime art. Both original and expanded state UI are included.
- Added `app/construction-qa.js` / generated `construction-qa.html`, with synthetic legacy schema-2 IndexedDB seed, actual UI nine-piece styling, tuck, shoe swap, preserved locks, conflict, save/worn/reuse, clear/Undo, browser reload and 390px overflow check. Updated existing standalone storage QA to exercise actual WardrobeBackup adapter; catalog fixture checks current schema.
- **Browser QA not run**: attempted Playwright launch; `/usr/lib/chromium/chromium: not found`, browser executable absent in this environment. No claim of browser/UI/device or owner acceptance. Native iPhone, accessibility, migration/rollback trial and new art import remain open.

Reproduce: `npm test`; serve `app/dist` locally and run `construction-qa.html`, `catalog-qa.html`, `qa.html`, `intake-qa.html`, `matcher-qa.html`, `shop-qa.html`, `looks-qa.html`, `mannequin-qa.html` and isolated PWA QA. Check generated browser logs; synthetic fixtures are disposable.

## Next work
1. Finish browser/UI and migration/rollback checks for the accumulated schema update on an available browser. Verify a physical iPhone before release.
2. Review the current pinned art package export: approved asset case semantics, geometry/checksums, ordered occlusion, versioned slot/presentation adapter and conservative import. Only promote reviewed supported cases with owner approval.
3. Extend rules/Shop to actual garment types and construction with owner wardrobe evidence; add optional closure, cuff/hem/sleeve states only when useful and supported. Base asset fitting remains prior to colorway editing.
