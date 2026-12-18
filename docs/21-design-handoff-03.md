# The Wardrobe — Editorial Workshop
## Design handoff 03 · December 17, 2026
**Status:** Recommended design baseline, with an interactive design prototype. Not production release approval. The owner delegated design decisions, after selecting hybrid art direction, hybrid morning experience, quick intake. This updates Decision 02 and does not modify the pilot v0.10.1 or its renderer, data, or matching engine.

### What the owner should try
Open the interactive preview in a regular browser; the example studio opens immediately for design review. Try swapping runners for loafers, locking one shoe, switching intent, switching Layout/Mannequin, marking worn and undoing it. Visit Closet, Shop and Looks. If desired, use My closet to try a disposable photo. **Do not entrust actual closet records or photos to this prototype: all entries reset on reload.** The production app must use real persisted inventory as default. The example demo has a completely separate workspace. No live retail information or actual-owner wardrobe inference is present.

## 1. Experience architecture
| Destination | Job, frequency & rationale | Primary action |
|---|---|---|
| Style | Daily urgent choice; relaxed everyday visible, styled and elevated options selectable. | Wear this, or start with a piece. |
| Closet | Capture/maintain real inventory; revisit when deciding or shopping. | Add piece. |
| Shop | Occasional high-intent in-store or online guidance, 0–3 justified targets. | Inspect target and copy search phrase. |
| Looks | Remember what worked; Saved and Worn are different concepts. | Reopen saved look or record actual worn photo. |

Backup, restore, privacy, style preferences, data health and reduced motion belong in overflow/settings, not primary navigation. No dashboard, catalog-like feed, daily fashion score, weather, paid tier, social feature, live price or arbitrary recommendation count. Use native back/accessible close for sheets; never require a swipe.

Design style: warm editorial workshop, intentional visual space, dominant images, minimal ornament. A calm neutral canvas and a single cobalt accent energize useful actions. Original photos are primary; the mannequin is an optional alternative to the same outfit, never an independent wardrobe.

## 2. Canonical outfit and experience rules
- Outfit composition is five slots: top, bottom, shoes, optional layer/accessory. Top + bottom + shoes are required for a complete look within this pilot's model; one-piece outfits are not in scope. Outfit is one object, with presentation preference, intent, locked slots and provenance. Saving/wearing snapshots records selected references and attributes; editing a garment later cannot silently rewrite history.
- Style first opens to a verified owned-only suggestion if one is supportable; otherwise an honest empty/no-match or draft. The interactive design preview instead opens directly to the clearly labelled example studio, so it is easy to evaluate. No fake owned clothes.
- Intention menu: Everyday (including comfortable/presentable), Streetwear, Elevated casual. The hybrid flow shows a look when available, but the user can begin with any garment. Occasion is a request, not a dress-code guarantee.
- Anchor selection locks the chosen piece. Existing locks remain until explicitly unlocked. Tap a visible slot to show a chooser with current selection, compatible candidates (or a labelled manual choice), Lock/Unlock and optional Remove. Changing only one slot does not randomly regenerate other pieces, change the view, or remove locks.
- Try another respects all lock constraints. In the preview it cycles a small curated set, never a real recommendation. In production use the validated matcher. If only current look remains, explicitly say no other supported option.
- Save (bookmark) and Wear this are independent. Save is reversible. Wear action requires a complete look, confirms with Undo, then optionally permits actual photo attachment in Worn history. Production needs date shown, duplicate-day handling and edit/delete without changing snapshots. This preview creates session entries, allows removal and undo, and omits advanced date treatment.
- Layout displays original photographs, illustrated equivalents only with provenance, or explicit missing state. Mannequin appears only for a supported exact equivalent. Unsupported illustration is distinct from recommendation abstention; it preserves layout and offers a return. Worn presentation shows actual user-uploaded photograph if available for the matching look, otherwise an empty explanation. Label illustrations as approximations; never imply fit, accurate drape, physical size or runtime generation.
- For a no-match request preserve the locked piece and all draft references; show a short reason, Change request and Build manually. Disable presentation switching while the no-match explanation is shown; manual returns to the preserved Layout with its unsupported/manual status. Validity comes from matcher, not UI or illustration availability.

## 3. End-to-end flows & hierarchy
### A. Wake up / style
1. Default Style: occasion, original-photo layout (or explicitly supported illustrative alternate), piece tray and primary action. View title and selected state are clear; no explanatory cards preceding clothes.
2. Choose an occasion or Start with a piece. Selecting a shoe is no harder than choosing a top; no dedicated shoe sub-app.
3. Tap a slot. Bottom sheet opens over the visible outfit, showing current choice and alternatives, Lock/Unlock, Clear/Remove. If a locked slot is tapped its other choices are disabled until unlock. Change updates only that slot. The primary image and tray update from the same outfit. Why this look? progressively discloses concise rationale and uncertainty.
4. Save independently or Wear this. Feedback and Undo stay reachable; actual photo optional rather than required. History keeps snapshots.
5. If no valid result, keep the user's working request and anchor, say which constraint/gap blocked it when evidence supports it, offer manual mode. If a representation alone is unsupported, don't call the outfit invalid.

### B. Add a garment quickly
1. Photo choice first (native camera/library access; regular file picker in prototype); keep original photo. On phone OS determine whether capture is offered by the picker. Do not require image segmentation/cropping or automatic classification.
2. Select category, named color; name synthesized from explicit selections and editable. Category and color are the minimum labeling necessary. A first photo plus these fields is the quick path. Other colors via More; optional cut/fit and occasion tags collapsed initially. No brand/price field before first save. Missing optional metadata can lead matcher to abstain; flag it contextually rather than pretending to infer it.
3. Save or Save & add another. Confirm and reset only after a successful commit in production. Preview updates in memory only; it intentionally does not test IDB durability.
4. Cancel with confirmation if draft changed; photo failure stays on form with a usable message. Provide a pending state during decode/store in production, disable repeated submission. Show newly added records in Closet, one tap to Style with this piece, which locks the slot.
5. Production edit/availability/archive remain contextual in garment detail; original media and worn snapshots protected. Duplicate detection is a future optional review aid, not auto-deletion or invented feature.

### C. Shopping
1. Category-first Shop; personal inventory evidence only, zero if no justified target. One target first, more only if materially different. The design prototype does not connect recommendations, so personal workspace always says no verified target; no fake personalized ranking.
2. Target: image with explicit hypothetical status, name, short wardrobe-based reason, copyable search phrase, visual characteristics, color alternatives, otherwise-owned example outfit. Fit specifics not assumed. Show visual compare with existing owned option when supported; one actual proposed hypothetical item, never implicitly added to closet. In preview the loafers example is a separate imaginary gap scenario, NOT the six-piece sample inventory or owner data.
3. Copy feedback only when clipboard succeeds; fallback select/copy phrase. No stock, seller prices or retailer scan. Production may store explicitly entered search targets separately and only mark purchased after affirmative owner action.
4. Alternatives are descriptive visual cues until revalidated. Show real owner wardrobe matches if actual matcher supports them. If no valid shopping target, explain what information or garment would help, not a generic upsell.

## 4. Screen and state inventory
Four primary views plus contextual sheets and a capture form; no unnecessary full-page destinations.
| View | Key variations & states |
|---|---|
| Style | populated suggested or manual draft; empty wardrobe; incomplete; no-match; locked anchor; layout; supported mannequin; unsupported mannequin; worn photo missing/actual; saved/not saved; wear undo |
| Piece/anchor/intent/why | chooser with current and alternative pieces; locked disabled choices; empty category; intent request; rationale or abstention |
| Closet | empty/populated/search no results; sample vs owned; contextual details; availability/edit/archive in production |
| Add | photo empty/preview, required unfilled/ready, optional collapsed/open, name/color sheets, error, discard confirmation, save & again |
| Shop | zero/personal; hypothetical example separate; category empty; compare; copy success/fallback; production actual 1–3 targets |
| Looks | saved or worn; empty or archive; snapshot photo or other representation; photo input; remove, undo |
| Settings | workspace toggle (review only), honest limits, production backup & restore, preferences |
| Loading/failure | decode pending or failed; storage opening/failed/blocked, no data loss; asset load failure fallback to actual photo or layout, never blank canvas |

## 5. Design system and implementation contract
- Color: paper #F8F6F1, ink #22241F, muted #64675F, stage #E7E3D8, tile #EEEBE3, line #DDDAD0, white #FFFEFA, action cobalt #2447C2, selection wash #E9EDFF. Color is not sole state: use text, checkmark, outline and lock glyph. Avoid vague status green/red without explanation.
- Typography: Fraunces regular (29–38px primary titles, 26–28px sheets), DM Sans regular/bold (16px body, 14–16px controls, 12–13px secondary metadata). Use local bundled licensed fonts or appropriate system fallback; don't block UI on font decoding. Preserve enlarged text fallback; use text wrapping on small windows.
- Spacing: 4px baseline, 8/12/16/20/24/32px, 20px side margins (14px on very narrow phone), 10–12px standard corners, 44px minimum hit target; 50px primary actions; 58px tab bar plus safe-area. Garment art tiles 58–76px in tray/chooser, two-column grid in closet; stage full bleed.
- Layout desktop centered at max 430px for concept review; production mobile width fluid, exact top/bottom safe-area insets, scrollable content with navigation fixed in reach, responsive stage minimum (do not shrink images until unreadable). Maintain context on navigation. At larger accessibility fonts allow natural scroll instead of clipping.
- Keyboard/focus: native buttons/file controls, meaningful labels on icon-only actions, selected states, focus-visible ring, sheet focus containment, Escape/back/close, focus returns to triggering control (prototype partial after rerender; production must guarantee), visible undo, announcements for important results. Keep modal backdrop and inaccessibility of underlying controls. No gesture-only actions.
- Motion: no forced movement/gesture animations. Preview has minimal motion; prefers-reduced-motion disables transitions. Production optional short crossfade only for representation changes, respect system and app override. Do not animate camera/fit to imply precision.
- Privacy/storage: preview uses browser-local session memory and local file object URLs; no external analytics, photo transfer or network data fetch, no IndexedDB write. For production reconnect pilot's IDB/backup with versioned records, protected originals, transactional commits, detect failures and offer backup/restore. Do not use preview as final closet. Keep user private references outside deployed artifacts.

## 6. Independent critique and fixes
| Scenario | Assessment and change |
|---|---|
| Morning speed | Big stage and always-visible anchor/occasion; keep primary action low. User still must verify suggestion quality on personal closet. |
| Swap one piece | Browser verified shoes change independently; locked choices disable; manual fallback retains draft. Avoid recommendation refresh that moves other slots. |
| Closet intake | Browser verified test image + category and color, then Save & add another returns clean form and actual session record. Optional fields collapsed; larger real photo batches, camera/HEIC and storage remain unverified. |
| In-store target | Shortened rationale, moved copy earlier, reduced visual height while preserving image, added compare. Actual need and compatibility require connected matcher. |
| Honest states | Tested conflicting request, manual fallback, unsupported illustration, personal shopping abstention. Sample and actual workspace separated. |
| Accessibility | Reasonable color contrast (blue/white and ink/paper), named target and control states, focus management and reduced-motion implemented; real VoiceOver, enlarged text, safe-area and narrow iPhone need device check. |
| Asset fidelity | Initial browser review found raw-alpha bounds included stray pixels and flat grid clipped. Corrected explicit archived crop bounds and grid min sizing; inspected corrected live view. Artwork itself is unchanged, and v0.9 cap/contact fit is not independently approved. |

Priority before production handoff:
P0: connect renderer/matcher through explicit state contract; no sample leak, correct no-match distinctions and snapshots. Real persistence/backup, real phone test and photo retention before actual use.
P1: measure five-to-ten-photo capture time on iPhone; check accessible focus, safe areas, text scaling, image failure and scroll preservation. Ensure shopping target completeness and reason from actual data. Tune loading/error/undo and edit/remove behavior. Confirm owner visual review of existing art.
P2: only after usefulness proved, more distinct outfits or shopping templates; keep asset production gate separate from UI work.

## 7. Validation record
- Automated: 14 model-state checks passed plus packaged-script parse; sample isolation, exact slot swap, lock, conflict, fixture transitions, snapshot separation, eight existing illustration keys, minimal intake, incomplete draft prevents save/wear, no fake personal recommendations. See test-results.txt.
- Live cloud desktop Chromium browser, 430px app shell: observed visual rendering of mannequin and revised layout; single shoe swap retained other slots; locked selection disabled alternative; conflicting Streetwear request retained loafers; manual fallback; wear confirmation/undo and empty worn history; sample Shop; closet input via disposable test fixture, category/color, Save & add another, new record isolated to personal session; style-with-piece anchor; unsupported mannequin and personal Shop abstention. Reset test session. File chooser reached and decoded a test image (not actual owner garment).
- Not tested: actual iPhone Safari/VoiceOver, mobile narrow viewport browser emulation, repeated real capture batch, actual worn-photo upload, storage persistence/restore, connected engine accuracy, actual user wardrobe, copy on iOS, accessibility audit. Static preview is not proof of production behavior. Owner-only preview status is reported alongside the delivered link.

## 8. Handoff direction
This is a candidate to finalize the design, not yet a production build. Freeze the visual language and IA unless owner testing exposes a real friction point. Implement the existing pilot capabilities against the layout/components, keeping matcher/renderer/data contracts separate. The production target is a local-first, free personal app, not the hosted session prototype. Proceed to one real garment-to-worn vertical slice and actual device review, then polish only actionable defects.

### Private review and contrast note
Owner-only hosted design preview: https://wardrobe-design-03.leantrout6.chatgpt.site . Deployment confirmed succeeded; access policy checked before deployment (custom, owner only, zero groups/external visitors). The static source contains only the illustrative project assets, code, and licensed fonts. Personal photos are selected into the page's session memory, not part of deployment. There is also a self-contained offline HTML copy for portability. The hosted preview is for review, not the final local-first app.
Computed contrast: cobalt on white 7.62:1, muted text on paper 5.33:1, ink on paper 14.51:1. Muted #64675F on the stage #E7E3D8 is borderline at 4.49:1; use a slightly darker muted token (recommended #60635B) for small text on that surface in production. This is not a completed WCAG audit.
