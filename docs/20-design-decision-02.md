# The Wardrobe — Design Decision 02
Status: second visual exploration; recommended direction, not a released design or a functioning product. The owner delegated design judgment after selecting a hybrid visual direction, hybrid morning experience, and quick garment intake.

## Product intent
A personal stylist that helps the owner choose wearable looks from a real closet, catalog garments quickly, and shop for useful missing pieces. An outfit is a collection of garment references; layout, supported illustrations, and uploaded worn photos represent the same look. Real photos take precedence. Illustrations are neither fit predictions nor generated live.

## Visual direction: editorial workshop
Warm, matte neutral surfaces let original clothing photography and existing mannequin illustrations dominate. A restrained saturated blue signals actions and selection. The layout has editorial typography and page composition, but predictable controls. Compared with concept 01, the outfit stage is larger and full-bleed, the navigation and brand are quieter, and repeated card borders are reduced. No weather, scores, fake stylist messages, or retailer-feed furniture.

Reference dimensions: 393 × 852 logical pixels, mockups rendered at 3×.
- Paper #F8F6F1; white #FFFEFA; ink #22241F; muted text #64675F; stage #E7E3D8; tile #EEEBE3; border #DDDAD0; action #2447C2; secondary blue surface #E9EDFF.
- Fraunces Regular for page titles and outfit intent, typically 28–37px; DM Sans regular/bold for everyday controls (13–15px in exploration). Production minimum aim 14px body and 16px input, with 11–12px only for nonessential labels. Use system fallback and local font assets if feasible.
- Base spacing 4px, major spacing 8/12/16/20/24/32px; page margins 20px; tiles 10–13px corners; selection has text/state, not color alone.
- Final implementation requires safe-area padding top/bottom; aim for at least 44×44 CSS px per interactive target, including chips and labels with expanded invisible hit regions. Static concepts are not evidence of accessibility or responsive fit.
- Motion: subtle selection/short opacity crossfade only when valuable, retain garments and scroll context across a swap. Reduced-motion setting and prefers-reduced-motion remove transitions.

## Information architecture
Style is default: most urgent repeated task. Closet is inventory and add/edit. Shop is a short list of wardrobe gaps, not a marketplace. Looks is personal saved and worn history. Backup/settings via overflow (not a first-level destination). No additional dashboard. Navigation preserves working outfit and filter/scroll state where practical.

## Concept screens
1. Style / Mannequin — same underlying piece tray, bookmark, occasion and alternate action as Layout. The look takes the majority of screen. Primary “Wear this” is an explicit user decision, not an engine claim or a photo upload.
2. Style / Layout — visual composition of garments, actual uploaded photos first; preserve view, request and holds when swapping. Tap an individual piece to open its choices or lock it. No gesture-only control. Use explicit swap/lock action in the forthcoming chooser refinement. Default Layout for new real garments unless supported equivalent is available and owner chooses Mannequin.
3. Closet — photos-first grid, search and category, one Add piece. Sample imagery is explicitly labeled, not represented as owned.
4. Quick Add — choose/take real photo, select category and a named color; editable name composed from explicitly selected fields, not image recognition. Fit and suitability are optional; save or save-and-add-another. Do not require garment cutout, illustration, brand, price or long metadata form. Illustrated tee is a sample form scenario; real capture uses real photo.
5. Shop — one target or 0–3 justified candidates when there is a genuine wardrobe gap. Example is espresso loafers with suggested characteristics and alternatives, not a live listing, actual owner gap, or price. On real data recommend only based on validated wardrobe compatibility, showing evidence and ownership, and allow copying search words.
6. Looks / Saved — a visual archive, separately from worn history. Example looks are not persisted or real user activity. Keep saves reversible and avoid duplicate bookmark actions.
7. Looks / Worn — honest empty history, optional actual photo after marking worn. “Wear this” should provide immediate confirmation and undo (or amend date) without demanding a photo.
8. Style / No Match — preserve locked anchor; state that a matching top/bottom could not be found within available data/rules. Manual build or adjust request. Do not conflate this with an unsupported mannequin, which should leave a valid layout and explain only that an illustration is unavailable.

## Workflow acceptance tests
- Morning: start with occasion or one garment, see one supported look immediately if available; tap a piece, swap only that piece and see the rest retained; mark wear with feedback and optional real photo. Save and wear are separate actions.
- Garment capture: minimize fields; must be usable in a series of 5–10 photos, retain data and show actionable errors when permission/storage fails. Real images visible and distinguishable from template examples.
- Shop: see one clear visual target, justification and alternatives without scrolling through arbitrary stock. If closet evidence is insufficient, abstain and state what information could help.
- Unknown/incomplete: samples never counted as owned. A hypothetical target cannot be silently used as owned. No artificial fit or color-certainty prediction.

## Implementation boundaries and decisions still open
This is a static concept using the existing project art (current pre-rendered mannequin combinations and garment cutouts); it does not replace the v0.10.1 pilot or verify persistence, rules or runtime. The sample screens intentionally illustrate different example conditions, not a single actual closet. No actual worn photo was available for this exploration. The small v0.10.1 dataset cannot guarantee recommendation quality; no scan, live prices, automatic classification or additional backend is implied. Images are not fit or body predictions.

Before a final handoff:
1. Validate photo-first capture, actual records, storage and restore; test on the intended iPhone and actual browser, not only a desktop render or preview.
2. Prototype a single real look end to end, lock/swap chooser, mark-worn/undo, unsupported mannequin state, no-match state, empty closet and real worn-photo view. Empty states must never suggest that owned clothes were detected.
3. Test shop abstention, target explanation and copy behavior with a small real closet (3–10 pieces to start); evaluate whether a suggested target is genuinely useful.
4. Verify text contrast, tap targets, voiceover labels/focus and safe areas, reduced motion, narrow/large text reflow, image load failure and local storage errors. Do not add screens until these flows work.

The next milestone is therefore a small vertical-slice prototype, not a full build or a larger mannequin library. Recommendation engine and presentation should remain independent.
