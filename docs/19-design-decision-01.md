# The Wardrobe — Design study 01: Style

Status: focused visual concept, pending owner review. No change to v0.10.1 or its recommendation engine/renderer. This record is separate from the project implementation decision ledger.

## Confirmed owner preferences

- Hybrid visual direction: Modern Lookbook + the material warmth of Editorial Workshop.
- Hybrid morning flow: show a supported outfit when possible; make starting with an anchor garment easy.
- Quick garment intake: photo followed by a few explicit selections, no long mandatory form.

## Proposed, not yet finalized

- Four primary destinations: Style, Closet, Shop, Looks. Style is the opening workspace. Settings, backup, privacy, and preferences stay secondary.
- One canonical outfit, three projections: Layout (owned photo first; labelled illustration fallback), Mannequin (supported illustrated approximation), Worn (actual immutable photo/snapshot when recorded). Never fabricate a worn photo.
- Default to actual wardrobe and current intent when enough information exists; only the isolated example prototype defaults to mannequin. In an actual empty/unmapped closet, Layout/empty state must be the default. Never mix samples with owned inventory.
- Style workspace starts with visual result, context picker, anchor entry. No required onboarding questionnaire. Tap a piece in the lower tray to open a choice sheet; keep other pieces stable. An explicit lock survives alternative generation. Show locked state in tray. Unlock/removal are explicit. Add one piece by opening Closet/contextual capture in later study.
- Brisk interaction without compulsory gesture. No swipe-only controls. Replace, close, choose, lock and unlock are explicit controls. No fabricated garment morph. Reduced motion disables motion and transitions.
- One blue primary action: Wear this. Save/bookmark is distinct from recording wear. In the real product, show confirmation only after successful storage, with optional photo. Preserve historical worn outfit snapshots.
- No strong match: retain current partial/draft or manual look, offer change intent/anchor or manual styling. A renderer limitation does not mean an outfit is invalid. Never auto-insert a purchase target. Shop only uses justified templates and owned data.

## Visual tokens

| Token | Candidate |
|---|---|
| Main surface | #F7F5F0 |
| Ink | #232520 |
| Secondary text | #656760 |
| Accent/selected/primary | #264BC3 |
| Selected surface | #E9EDFB |
| Art stage | #E7E3D8 (matches existing pre-rendered art's background) |
| Subtle boundary | #DEDED6 |
| Navigation / sheet | #FFFEFA |
| Typography | DM Sans, regular 400 and bold 700; system fallback |
| Wordmark / page headline | 22 / 34 CSS px, strong weight |
| Body / controls | 13–15 CSS px; secondary captions 11–12 CSS px; reassess on device and larger text |
| Spacing | 4-point foundation; 20px page inset, 8–12px grouped gaps |
| Shape | 18px stage; 14px action; 24px sheet; pill chips |
| Touch | Aim 44px min. Main controls >=44px; check all interactive targets after font scaling |

Computed WCAG-style contrast ratios (not a full accessibility audit): ink on paper 14.20:1; cobalt on paper 6.70:1; white on cobalt 7.30:1; secondary text on paper 5.26:1; stage annotation text on stage 7.11:1. Non-text boundary contrast, large text, focus, screen readers and safe areas require interactive browser/device validation.

## Delivered assets

- Three high-resolution static visual mockups (393 × 852 CSS-pixel target simulated at 3× scale), independently composed from the same project assets and design tokens: Main, Layout, Swap. These are designs, not HTML screenshots or evidence of live runtime.
- Standalone HTML design concept includes sample mannequin/layout/worn empty state, sample garment replacement, intent selection, anchor lock/remove/unlock, limited alternate samples, explanatory sheet, simulated saves/worn confirmation, secondary navigation stubs. No local persistence, no backend, no real closet, no real shopping, no actual recommendation-quality claim. All imagery is existing v0.10.1 art; illustrations are not personal garment photos or fit evidence. No private Pinterest screenshots embedded.
- Uses eight already pre-rendered outfit examples and six existing garment thumbnails, not live image generation. No new artwork, model, or renderer change.

## Design critique before wider mockup

1. Validate the actual morning decision at 393 × 852 and shorter viewport heights. The header and title occupy meaningful space; if the figure feels too small, collapse the product wordmark or move the context row rather than cramming more controls.
2. The sample garment tray establishes recognition over recall, but the five-column labels and thumb artwork need on-device checks. Test larger text, reachable controls, distinguish empty accessory from missing required item, and show explicit locked indicators. The chooser must still work at a large closet size.
3. A two-option shoe sheet is fast, but a large wardrobe will require filter/category navigation, grid scroll, and availability cues. Keep selection state visible, preserve other garments, and show reason for uncertain or manual choices.
4. The illustration is more polished than a real uncut closet photo could be. Test real rectangular garment photos and a non-mapped outfit before approving Layout as a daily interface; visual honesty outranks a perfect collage.
5. Verify labels and action hierarchy: the owner understands Wear vs Save, can find Worn later, and recognizes that sample items are not owned. Avoid treating manual selections as endorsed recommendations.
6. Next study, after owner feedback: Style empty/no-match and real worn-photo states; Closet quick photo intake; then shopping target. No broad screen inventory or implementation until this visual/interaction direction is agreed.

## Evidence and limits

The three PNGs decode at 1179 × 2556 and were visually inspected. The HTML is self-contained, all data-URI placeholders resolved, embedded script passed Node syntax check. The installed Chromium launcher pointed to a missing executable, so browser interaction and rendering were not verified. Safari, iOS file preview, real target device, screen reader, safe-area behavior, dynamic font size, and gesture performance remain untested. Static mockups and HTML are separate implementations and may differ in layout details; the PNGs are the visual review reference. No changes to real user data. No public hosting.
