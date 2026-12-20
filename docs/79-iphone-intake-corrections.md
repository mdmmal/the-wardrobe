# Phase 2 / 8 — first owner iPhone intake and corrective candidate

December 20, 2026. First real garment saved successfully on private deployed build `ca66f422e74fd23cf72e`. Owner reports guided capture and suggested crop partial, background removal / color sampling / suggested reference failed. Follow-up reports no visible crop change, no sampling response and no suggestions. The UI had a clipped prepared-photo preview; the guide and garment proportions did not align. The plain background method explicitly declined the textured/uneven scene. No actual owner images, photo bytes, names, backups or record identifiers are included in Git.

## Corrections

- Shorter standard tee outline and optional boxy/cropped top guide. Capture remains full-frame, guide never drawn into the original.
- Add/Edit preview now contains the whole photo; change-photo button no longer occludes it.
- Direct canvas target and touch-pointer sampling (movement/click duplication guarded), visible Sample at marker button, existing explicit color selection and manual palette retained. Synthetic direct non-bubbling click failed before correction; not proof of the exact iOS root cause.
- Explicit crop refusal or no-change feedback. New opt-in contrast-based crop is a conservative alternative for centered, substantially darker/lighter tops, bottoms or layers. It will refuse ambiguous separation; review and undo before apply.
- Extra opt-in contrast-based removal on uneven-surface refusal. Requires stable, contrasting central envelope with no competing object or clipped boundaries; removes only border-reachable opposite-tone pixels. Inspect removed area before applying, or restore original. Reuses existing border-derived transparent PNG contract, so already accepted derivative bytes remain immutable; no automatic reprocessing/schema/reader change. Not general semantic garment segmentation. Similar-tone fabric, shadows, complex patterns and lighting may still fail or be mistaken for background; refuse when unsure and keep the original.
- Type-only reference options when a specific subtype is recorded but no shape/construction details exist. Rank by primary color where applicable, maximum three, clearly label unverified fit/construction. No matching based on photo pixels, model guessing, automatic mapping or contradiction bypass. Explicit visual selection remains necessary.

## Independent evidence

Candidate `befdda3a25abdce9827e`, QA `ce63d1eef473fe566827`. Local pinned source suite 34/34 commands / 141 PASS lines. Alternate Chromium 152.0.7977.0 full scenario suite 11/11, 389 checks (109 intake), including real Playwright mobile-context touchscreen action and exact accepted derivative preservation. Source masks: two exact contrast foreground masks, including enclosed light graphic; five ambiguous/clutter refusals; existing 20 crop suggestions/8 refusals, additional contrast crop textured case and four refusal cases. Existing native exact pinned v3 to candidate rehearsal 8/8, including old-reader refusal and forward recovery. Not a v4-to-candidate rehearsal, not Safari/WebKit or iPhone proof.

- [Before correction, synthetic direct target regression](../app/qa/evidence/2026-12-20-iphone-intake-before-fix-chromium152.json)
- [Corrected full local Chromium regression](../app/qa/evidence/2026-12-20-iphone-intake-corrections-chromium152.json)
- [Exact v3/current native synthetic rehearsal](../app/qa/evidence/2026-12-20-iphone-intake-release-native-chromium152.json)

Owner device retest remains required (2.7–2.11, 8.6, 8.11). Current deployed version unchanged; no live update, downgrade, owner data mutation, art changes, new dependencies or service cost. Before any trial update, keep private owner backup, package and independently verify exact candidate against current deployed release, request authorization, then retest the existing saved garment in Edit. Do not add duplicates or ask owner to clear app data. Only after successful corrections continue 5–10 real garments and subsequent app/appearance acceptance gates.
