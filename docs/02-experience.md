# 02 — Experience and interaction specification

## Design direction
Working name: The Wardrobe. A private editorial studio, not a dashboard full of scores. Deep ink and warm ivory, muted earth tones, garment photography and detailed illustrations; readable typography and spacious controls. Concept board in private references is inspiration, not a literal acceptance screenshot. Proposed palette: ink #191817, surface #272521, paper #F1E9DB, muted text #B7AD9D, accent #D0AE7C; verify contrast in actual UI. Light photo/layout surfaces should not require dark-mode inversion of assets. Use system fonts initially; no external font dependency. Keep chrome quiet and let the outfit dominate.

## Information architecture
| Destination | Primary job | Contents |
|---|---|---|
| Today | Get dressed quickly | Occasion, outfit suggestion, change one piece, save/wear, recent favorites |
| Closet | Know what is owned | Garment grid, filters, quick add, image processing, edit, availability |
| Style | Build and visualize | Active outfit, Layout/Mannequin/Worn mode switch, pieces, palette, fit notes, reference recreation |
| Shop | Buy intentionally | Plan / Find / In-store / Saved; visual category picks, missions, contextual evaluation, search and comparisons |
| Learn | Improve judgment | Lessons with examples, glossary, measurement guide, color and silhouette explorations |

Profile/settings can live behind a header button: measurements, preference editing, backup/restore, privacy, motion, storage status. Avoid adding tabs for minor workflows.

## Style workspace (core)
Top: title and current intent (e.g. Build around my boots). Visual mode switch: **Layout | Mannequin | Worn**. Central stage: large enough to see full silhouette or piece detail; avoid burying it below introductory text. Bottom: garment tray with category chips and current items, add/replace, lock, remove, undo. Context actions: Generate alternatives, explain look, save, mark worn. Keep a clear owned / candidate / generic illustration label. A candidate can be visualized but never silently enters owned closet. A missing garment may be shown as a gap, not a ready-to-wear suggestion.

Layout mode: editorial collage on paper-like canvas. Arrange top/layer, trousers, shoes and accessories; preserve aspect ratios, allow tap to inspect piece or replace. If actual cutout is missing, use cropped photo tile or generic illustration. Avoid pretending a rectangular photo has transparent background. Optional later: custom drag-to-arrange; fixed templates are enough initially.

Mannequin mode: centered full-body art; same outfit IDs and colors, front pose, distinct visible silhouette, accessories where possible. Show small 'Illustrated approximation' label and an explicit 'Not a fit prediction' note in details. Change pieces instantly; show unknown or unavailable visual archetype clearly. User can switch fits for a hypothetical item without altering the measurements of an actual owned garment. If a layer combination is not supported, show a layout fallback and explain it.

Worn mode: existing worn images associated with this outfit revision, or a prompt to take/import photo. Capture optional notes, date, occasion, rating and specific fit comments. A future edited version of an outfit must not change the look represented in an earlier photo. Show original actual photograph even if illustration library is upgraded.

## Assembly animation
Default direction: layout -> mannequin. Match pieces by stable IDs. Move/scale the flat-lay representations toward their body anchors, crossfade into aligned on-body assets; fade body in before final layers settle. Reverse for mannequin -> layout. Do not deform real photos into fake cloth. Pause or snap on interruption; latest state always wins. Target 350–600 ms total with reduced-motion instant state change. A visual transition is nice but never blocks changing pieces or accessing controls. Actual worn photos do not animate as separate pieces.

## Primary workflows and empty states
### Add a garment (fast path)
1. Pick photo/cutout or skip. Select category, color, cut and name; all fields editable. Default ownership = owned only if chosen in Closet flow.
2. Optional crop; if transparency exists preserve it. Save original and derived display thumbnail.
3. Choose archetype from 3–5 relevant thumbnails, choose fit variant and shade; 'No close match' allowed. Extra fabric, measurements and tags can be added later.
4. Show preview of flat lay and mannequin equivalent. Save locally; provide undo.
Empty closet: offer add first piece, sample demonstration explicitly labeled, and quick-start photographing 25–40 frequently worn pieces over time; no invented inventory. Samples do not mix with personal recommendations.

### Style a piece / get dressed
Pick occasion, weather comfort (manual), aesthetic, or lock anchor item. Return up to three distinct complete owned outfits if enough valid items. Show why, an alternative and any uncertainty. If insufficient, say which slot is missing; optionally show hypothetical alternatives in a separate section. Replace one piece without rebuilding others. Save look; mark wear only on explicit action.

### Recreate inspiration
Import reference photo locally or add link plus manual tags. Select approximate garment roles, palette, fit and focal detail. Compare actual closet, map to closest pieces, show missing pieces and a generic preview. Reference itself remains unaltered; no automatic image parsing promised. Optional AI handoff generates proposed tags; owner confirms them.

### Before buying
Add candidate (photo optional) with price, shipping, size chart/measurements, color and cut. Compare to closet and target recipes. Display outfit examples with candidate marked, redundancies, measurement uncertainty, budget and relevant search terms. User chooses pass/save/buy; only explicit 'Mark purchased / add to closet' changes ownership.

### Learn and journal
Lessons are short and visual: rule, why it helps, good example, exception and actionable check. Link from recommendation reason to relevant lesson. Worn photo prompts after saving or marking worn, not intrusive reminders. Feedback choices include love, wear again, too oversized, too long, colors off, too formal/casual, not me, other. Never treat no feedback as dislike.

## UX constraints
Design for iPhone portrait, safe areas, touch targets at least 44 CSS px where feasible, scrollable tray, no hover-only actions. Text alternatives for art and photos; color names alongside swatches; keyboard and focus behavior on desktop; respect prefers-reduced-motion. Test large text and landscape fallback. Offline: external links clearly require network; do not show fabricated weather, discounts or live availability. Failure states: failed import, quota error, unsupported image type, unavailable asset, no valid outfit, corrupted backup. Each must explain next action without deleting existing data.

## v0.2 Shop entry and visual behavior
See docs/08 for the complete flow. Shop opens with clothing/footwear/accessories tiles, then 0–3 justified target cards. Missions show reference, owned/missing pieces, actual or generic artwork and swatches; accept an alternative and immediately re-evaluate the entire outfit. In-store is visual first, no stock promise. Shoes-first anchor is a dedicated Style entry. Elevated Everyday and effort/comfort are selectable. No good outfit is a valid result: show reasons and separate hypothetical repairs.

## v0.6 mannequin preview behavior
The approved fixed-pose illustration uses depth-aware garment components; garment removal must clear its mask, and combination warnings must distinguish art from style. If two compatible closet pieces lack a verified rendering contact, keep their outfit state and show the Layout/photos, with a concise “Mannequin preview unavailable for this pairing” message. Do not invent a polished image or change ownership. Device interaction remains unverified.
