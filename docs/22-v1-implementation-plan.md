# V1 MVP integration plan — approved design, engineering pending

**Decision:** The owner accepted Design 03 for a V1 MVP on December 18, 2026, saying “For a v1 mvp it’s fine.” Freeze the Editorial Workshop visual baseline and the four-tab IA. This is design acceptance, not approval of the real matcher, final artwork contacts, persistent storage, shopping quality or iPhone runtime.

The purpose is a free personal utility, not a general consumer app. Avoid redesigning, speculative features, new paid services, and mass artwork generation until a real outfit journey works.

**Scope reconciliation (Dec 19, 2026):** Subsequent owner-directed decisions authorized the 84 reference cells and targeted art supplement (docs/30–32), independently managed asset preparation (docs/33), assisted intake and local consolidated shopping (docs/52). These bounded exceptions supersede the earlier sequencing restriction, not the real-outfit acceptance criteria or ban on speculative expansion. The independent audit identified stale browser evidence after the v3 release; current priority is green source/Chromium/WebKit regression and safe baseline trial readiness (Layout fallback is sufficient to begin). Continue only useful non-device work, primarily observed defects, storage durability and minimal trial measurement, while actual owner/iPhone validation is deferred. No further broad scope or public deployment; see [live status](../STATUS.md).

## Current sources of truth
- `docs/21-design-handoff-03.md`: final MVP UI/UX design. Earlier design decisions remain history.
- `prototype/closet-v0101/core.js`, `storage.js`, `app.js`: pilot behavior and data contracts. Reuse and adapt, not replace indiscriminately.
- `prototype/outfit-v09/render.js` and `manifest.json`: existing candidate native renderer; retain exact mapped art and known limitations.
- `prototype/closet-v0101/previews/` and `thumbs/`: validated pre-rendered candidate states for mobile; don't paint a new outfit or infer equivalent garments on the client.
- Original docs 01–18 specify product constraints and prior research; resolve discrepancies against this plan, the approved design handoff, and the actual code. Never claim a prototype capability is shipping without evidence.

## V1 priorities

### 1. Establish one real application shell and data contract
Create production application source in a new `app/` directory without rewriting either historical reference. Use the approved Design 03 shell, components and typography. Keep UI, canonical outfit/state, renderer and matcher as distinct modules. Separate real closet from example studio. Default to My closet in the actual app, not the example studio (the design-only preview intentionally opens examples). Add local persistence initialization/loading/error, stable schema, migration boundary, and safe backup/restore. No cloud wardrobe.

**Acceptance:** real and example records cannot mix; empty closet is clear; existing data errors cannot silently wipe a closet; can export/restore valid records and reject malformed backups; existing unit tests remain passing. Do not automatically import prototype storage from an unrelated origin.

### 2. Real photo-first garment intake
Minimum photo/category/color; editable derived name, optional cut and occasions. Save & add another; cancellation confirms a changed draft; show storage/permission/decode/size failures and preserve recoverable form input. Keep original photo independent from generated/derived artwork; explicitly handle no illustrated equivalent. Allow contextual edit/archive/availability without changing stored outfit snapshots.

**Acceptance:** 5–10 representative garment photos can be entered comfortably, saved, reloaded, filtered and found; failed commit doesn't report success or discard draft. Test iPhone Safari photo picker and format limitations with actual device. No automatic classification or cutout service.

### 3. Style a real outfit
Connect the conservative existing matcher; preserve user-selected occasion and locked slots. Use explicit owned and available garments, no false confidence scores. Show valid recommendations or honest no-match and manual draft. A single-piece swap preserves other selections and doesn't assert that a manual combination has been validated. Layout uses real photos; supported pre-rendered mannequin only when exact equivalent is explicitly declared. Rendering failure is not a styling failure. Worn photos and saved looks refer to snapshots of the same outfit.

**Acceptance:** choosing/locking shoes, tops, bottoms, layer or accessory works; alternatives respect locks and owner constraints; incomplete drafts cannot be logged as complete; unsupported mannequin falls back to Layout; explicit override/manual selection is possible; all eight known image mappings and unchanged native render tests pass. User judges actual usefulness (not just palette rules).

### 4. Real shopping workflow
Return zero to three justified category targets using actual owned wardrobe/complement evidence. One target photo/illustration, why based on actual inventory, concrete fit/shape/color cues, owned example outfit, explicitly hypothetical target, copyable search phrase. Do not promote sample target into owned space. If no target justified, say so. Manual shopping remains possible. No fake stock, prices, retailer scanning or arbitrary padding.

**Acceptance:** no real closet -> abstention; no duplicate recommended target unless meaningful replacement justified; hypotheticals cannot be worn as owned unless user actually adds a record; use example outfit only with verified real complements. Evaluate in-store task separately from browser layout.

### 5. Looks, feedback and resilience
Save and mark worn are distinct reversible operations. Preserve immutable snapshots. Worn photo optional; actual photo must have explicit source. Settings/backup secondary; handle failed writes, image loads, storage quota, disabled states, reduced motion, large text, focus, safe areas and offline restart.

**Acceptance:** save -> edit closet item -> saved/worn snapshot unchanged; mark worn -> undo works; actual worn photo attaches correctly; export/restore round-trip after restart. No claim of cryptographic encryption or guaranteed durability.

## Definition of done
- A single end-to-end vertical slice: real garments -> anchor -> suggested or manual outfit -> save/wear -> optional actual worn photo -> restart/backup. Actual iPhone Safari and owner review required, including previously reported mobile preview problem.
- Measurements: record capture time over a 5–10-item sample; whether morning decision is easier; whether individual swap and store target can be reached quickly; log qualitative owner's reaction. Do not invent thresholds or results.
- Unit and browser regression evidence recorded in a dated QA log, with actual devices/browser versions. Keyboard, large text, contrast and VoiceOver/screen-reader checks; review artwork contacts with owner.
- Keep design approval distinct from engineering release readiness. Unverified features remain marked unverified.

## Explicitly out of scope
New backend/accounts/analytics/payments, expanded style AI, live retailer integrations, automated stock/prices, further broad mannequin catalog beyond the owner-authorized references, recommendation confidence scores, body measurement/fit prediction, social features and speculative redesign.

## Work order
P0: data contract + storage; garment intake; canonical outfit/lock/swap + honest recommendations; supported projection; save/worn.
P1: justified shop targets; backup/resilience; actual iPhone/accessibility checks and fixes.
P2: owner validation of a meaningfully different artwork/outfit benchmark after utility proven.
