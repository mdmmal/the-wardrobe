# Status

> Generated from `status.yml` by `tools/status.mjs`. Do not edit by hand. Scope and acceptance: [master checklist](docs/34-master-production-checklist.md).

DONE = verified item acceptance; SRC = source-complete, acceptance pending; PART = partial; OPEN = not started; EXT = art branch. V = verified code/test; R = repo-reported; O = owner-run; N = not run.

Counts are **unweighted work items, not product completion**. Baseline audit: b2ffd09; art: b9971ea. No gate is passed by counting checkboxes.

## Totals (work items only)

| DONE | SRC | PART | OPEN | EXT | Total |
|---:|---:|---:|---:|---:|---:|
| 28 | 12 | 22 | 9 | 2 | 73 |

## By gate

| Gate | DONE | SRC | PART | OPEN | EXT | Total |
|---|---:|---:|---:|---:|---:|---:|
| A | 5 | 1 | 1 | 0 | 0 | 7 |
| B | 2 | 1 | 8 | 0 | 0 | 11 |
| C | 5 | 1 | 1 | 0 | 0 | 7 |
| D | 3 | 3 | 1 | 1 | 2 | 10 |
| E | 3 | 3 | 1 | 1 | 0 | 8 |
| F | 8 | 2 | 2 | 1 | 0 | 13 |
| G | 0 | 0 | 0 | 5 | 0 | 5 |
| H | 2 | 1 | 8 | 1 | 0 | 12 |

## Next up (by priority)

1. **2.1** [PART] Photo/category/color intake, edit, archive, availability, search — Owner v6 trial: five real closet images visible at 6:52–6:53; after one metadata edit at 6:55 all five show Image unavailable, metadata remains, tab navigation does not recover. P0; physical data recovery/retention not proven. Defensive candidate in docs/86; docs/97 condensed intake/edit review source-tested; no deployment.
1. **2.11** [PART] Test 5-10 real garments; record intake time and corrections — Owner v6 tested five actual garments; initial speed/quality feedback positive, several cutout limitations, then all five photos unavailable after edit. Overall trial FAIL; do not request further additions until persistence is safe.
1. **8.1** [PART] IndexedDB store, backup/restore, snapshots, conflict and quota guards, PWA, cold offline — P0 owner v6 image availability failure after normal metadata edit, five images missing while garment metadata persists, including after navigation. Exact cause and recoverability unconfirmed. Defensive candidate preflights retained image bytes, detaches database-backed handles and preserves photo identity in metadata draft; no published fix. Docs/88 adds explicit fresh read-only local photo audit (original/prepared/history totals, bytes vs decode failures, timeout/cancel), source fault tests passed; actual device recovery and native UI verification pending.
1. **x.1** [SRC] CI on every push: Node suite, Chromium and WebKit browser runner — Workflow active; first run 50578103759 none started due to billing. Prior runs 50625583119, 50714038367, 50714671745, 50717837374, 50721056492, 50725225007, 50726892003, 50727713052, 50729457286 and 51176022314 failed for all three jobs; latest returned no step detail, account blocker not shown resolved. Owner-directed local alternate Chromium workaround retained; managed browsers/WebKit and hosted CI not passed.
3. **8.10** [PART] Regression on current HEAD — Docs/86 defensive candidate source 35/35 commands / 143 PASS lines; alternate Chromium 158 default build 11/11 / 393 checks incl. eight-photo native metadata-edit regression, original/derivative/history bytes and navigation. Docs/88 diagnostic source 35/35 / 144 PASS lines. Docs/89 current crop-local source 36/36 / 145 PASS lines, including actual preview canvas module with injected masks and exact learned crop metadata backups. Docs/90 bounded refinement + automatic plain fallback source 38/38 / 148 PASS lines. Docs/91 category-first quality 39/39 / 150 PASS lines; docs/92 full-height editor 40/40 / 153; docs/93 one-tap prep 41/41 / 158; docs/94 live alpha-aware presentation 42/42 / 162; docs/95 contextual color review 42/42 / 165; docs/96 reviewed silhouette hints 43/43 / 168; docs/97 compact intake review 43/43 / 169. Browser/model files unavailable; native assertions staged but NOT RUN. Exact v6-to-candidate/model-enabled run, hosted CI and WebKit NOT RUN. Real iPhone trial FAIL; no publication.
8. **8.6** [PART] Authenticated Safari/standalone launch, native picker, Files restore, airplane-mode writes — Owner v6 local model fast, smart crop airplane-mode evidence; full offline background-removal not established. Photo availability fails after edit in same app. Browser/installed mode and exact cause not determined.
9. **4.10** [OPEN] Owner reviews and promotes a bounded art subset — start with footwear 16/16, bottoms 16/16, supplement 20/20; zero packs promoted today
9. **x.5** [PART] Owner-approved intelligent garment intake and editorial presentation — Docs/87: mandatory validated capture/import, automatic crop-local detection/refinement/retry, single-screen editor, fallback-only manual brushes, ranked material/wash-aware color and AI attribute suggestions, standardized editorial layout, zero recurring paid APIs. P0 photo persistence remains release blocker. Docs/89 crop-local geometry and docs/90 bounded mask cleanup plus one automatic plain-background fallback source-tested; docs/91 category-first guided camera and mandatory shared local quality checks with blocked strong refusals, explicit uncertainty and crop-region recheck implemented. Docs/92 full-height preview with crop handles, original/prepared comparison, bounded scrollable tools and persistent apply/cancel, source-tested; native phone gestures/layout unverified. Docs/93 one-tap automatic preparation with one model pass, bounded crop-local fallback, gross source-envelope disagreement and output quality checks, review/undo/cancel, source-tested. Docs/94 live closet and owned Layout: contained photos, read-only all-alpha fit, role-aware responsive grid; source-tested. Historical/sample displays unchanged. Docs/95 contextual visual shades, immediate dominant-tone review after accepted plain/learned cutout and explicit family confirmation, source-tested. Docs/96 approved-cutout silhouette hints (shorts, short/long sleeves) and explicit confirmation/skip, source-tested; docs/97 condensed review with grouped photo/action card, compact confirmed color/category, collapsed advanced detail/matching and reserved save row with required-state reason, source-tested; broader recognition, photometric/orientation correction, fully automatic preparation-to-confirmation flow, robust blur/semantic quality, persistent wash/accent attributes, native/device acceptance and target rates unverified.

## Gate A

- [x] 1.1 Audit schema-1 fields, legacy asset IDs, five roles, eight-case key `V`
- [x] 1.2 Versioned reference/illustration registry `V` — 84 entries; stable IDs; six legacy IDs preserved
- [x] 1.3 Practical taxonomy (type separate from cut, fabric, color) `V` — 37 subtypes across 5 roles
- [x] 1.4 Optional garment attributes; unknown stays unknown `V` — neckline, sleeves, length, rise, pattern, material, shoe model, colorway label
- [ ] **PART** 1.5 Explicit reference + immutable art link `V` — link schema and conflict guard work; no approved pack exists to exercise it
- [ ] **SRC** 1.6 Backward-compatible migrations and rollback `V+O` — schema 1/2/3 import verified; exact v3/current native worker migration, protected marker 4 older-reader refusal and forward recovery preserve all synthetic metadata and photo bytes (docs/74); actual owner recovery/iPhone pending
- [x] 1.7 Taxonomy and reference selection tested independent of art `V` — samples never enter owned space

## Gate B

- [ ] **PART** 2.1 Photo/category/color intake, edit, archive, availability, search `V+O` — Owner v6 trial: five real closet images visible at 6:52–6:53; after one metadata edit at 6:55 all five show Image unavailable, metadata remains, tab navigation does not recover. P0; physical data recovery/retention not proven. Defensive candidate in docs/86; docs/97 condensed intake/edit review source-tested; no deployment.
- [ ] **SRC** 2.2 Quick add adapted to catalog (photo, type, color, optional reference) `V` — owner acceptance pending
- [x] 2.3 Search/browse facets `V` — Category and text intersect recorded subtype, cut, material, color, availability, exact normalized model and reference/equivalent status; unrecorded distinct from Other, active/archive isolation, explicit apply/reset/cancel. Actual Chromium 320/390px and native record/byte no-write checks pass. Real device/closet usability still Gate B/H.
- [ ] **PART** 2.4 Correction, unlink, reconfirm without duplicating items `V+O` — Owner v6 normal edit triggered loss of all five images in same session; earlier metadata correction synthetic passes do not establish physical reliability.
- [ ] **PART** 2.5 Phone photos and HEIC `V` @0aa7e7d — docs/71: actual still JPEG/PNG/WebP header/size before required decode; generic MIME byte-preserved; HEIC/animation fallback; bounded native decode and resource cleanup reverified in Chromium; real phone picker/HEIC conversion and actual camera photos remain unverified.
- [x] 2.6 Visual swatch palette (quick and extended) `V` — canonical color keys unchanged
- [ ] **PART** 2.7 Reversible framing and local plain-background cutout `V+O` — Owner v6: fast learned removal on tee and jeans, paired loafers succeed once but another photo refused, cream polo mask removes much of garment; existing crop ignored for smart inference. Keep originals/review, no overall pass. Docs/89 fixes crop-local model input/preview in source, injected-mask pixel alignment across four rotations; Docs/90 adds bounded mask-only isolated artifact suppression and one stricter plain-background alternate for weak/unstable masks, with crop-local review and no forced save; synthetic pixel truth and refusal tests passed. Docs/93 one-tap local preparation, source-envelope versus learned mask check, strict fallback, independent alpha/pair checks and mandatory review source-tested. Real learned inference, fabric/shadow and difficult photo accuracy not revalidated. P0 storage release gate open.
- [ ] **PART** 2.8 Suggested crop with undo and explicit apply `V+O` — Owner v6: fast useful smart crop on tee and jeans; airplane mode shown during jeans smart crop. User reports crop followed by removal processes whole image. Docs/89 source correction maps smart proposal margins into the selected rotated crop without expansion; learned cutout preserves selected geometry and keep-background restores it. Synthetic canvas/backup tests passed; Docs/92 direct crop geometry and full-height editor with draft-only drag, fallback sliders and undo controls source-tested; native model/device acceptance pending.
- [ ] **PART** 2.9 Guided garment capture (17 category/shape overlays) `V+O` — Owner camera works but fit guide partial; shorter standard top guide and optional boxy/cropped outline. Native synthetic capture and 17 guide source checks passed previously; docs/91 category-first camera/import and bounded mandatory quality gate source-tested. Strong edge/competing-object refusal, explicit uncertain review, exact selected-region check; textured/clipped or blurred uncertainty remains. Native/device/physical alignment retest pending.
- [ ] **PART** 2.10 Assisted color and metadata-first reference matching `V+O` — Owner v6: repeated offline denim samples return blue-gray swatches, but closest shortlist omits Denim; manually chosen Denim and Jeans-type reference retained. Docs/95 source-tested contextual reference shades, both reported hexes now prefer Denim, distinct canonical family shortlist and separated closest-match cue. Reviewed plain/learned cutout dominant-tone draft review, tie/multi-color/out-of-palette abstention and explicit confirmation. Docs/96 source-tested narrow approved-cutout silhouette hints for shorts and short/long sleeves, explicit confirmation/skip and non-overwrite. Owner-device validation, persistent wash attributes and broader garment recognition pending.
- [ ] **PART** 2.11 Test 5-10 real garments; record intake time and corrections `O` — Owner v6 tested five actual garments; initial speed/quality feedback positive, several cutout limitations, then all five photos unavailable after edit. Overall trial FAIL; do not request further additions until persistence is safe.

## Gate C

- [x] 3.1 Five-role outfit, locks, stable alternatives, Layout/Mannequin/Worn `V`
- [x] 3.2 13 explicit slots with required core and legacy migration `V`
- [ ] **PART** 3.3 Presentation state `V` — unspecified/untucked/full tuck done; partial tuck, collar, sleeve, hem deferred
- [x] 3.4 Independent accessory add/remove; belt only on belt-loop waistbands `V`
- [x] 3.5 Swap one piece preserving locks and compatible state; undo; manual assembly `V`
- [ ] **SRC** 3.6 Snapshot persistence of art-pack/pose/version links `V` — Docs/77: actual isolated Chromium old/new QA-only pinned packs, same retained recipe, two saved and two worn snapshots; explicit current mapping edits and reuse preserve historical links/pose/tuck and original photos. 15 exact-version image comparisons across eight check groups; cold artwork replay, both native backup restores, missing-version refusal/caption, and exact old-cache checksum repair/removal/re-download through Settings pass (docs/77 follow-up). Approved-pack and owner acceptance remain pending.
- [x] 3.7 Original photos in Layout; no fake fit when mannequin unavailable `V`

## Gate D

- [ ] **EXT** 4.1 Art pack 0.3.0 `R` — superseded by 0.6.0; only the 0.3.0 manifest fixture lives on main
- [x] 4.2 Manifest structure, ownership, dimensions, checksums, status semantics reviewed `V`
- [ ] **PART** 4.3 Re-run selected native art cases `V+R` — Docs/76 independently reproduced 29 pinned v0.6 cases/90 parts pixel-exact, incl. 17 prior native RGBA hashes; actual app phone-sized contacts compared on both widths. Immutable master preserved; owner visual acceptance still pending.
- [x] 4.4 Importer accepts only approved manifests/parts; quarantines QA approvals `V`
- [x] 4.5 Versioned exact asset/presentation resolver with Layout fallback `V`
- [ ] **SRC** 4.6 Browser renderer: lazy decode, cancel stale renders, bounded caches `V` — actual pinned QA-only v0.6 pack: 29 cases rendered at 320/390px, repeat swaps, explicit missing-art fallback (docs/76); approved pack/device acceptance pending
- [ ] **SRC** 4.7 Opt-in verified download, resume, repair, version retention `V+R` — 38 versioned PNG entries, 18/18 cold-offline compositions simulated; docs/76 actual Chromium downloaded 91 real QA-only PNGs. Docs/77 two pinned packs (16 entries, 4,348,495 bytes), exact cold old/new saved and worn replay, old metadata/cache isolation, old master corruption refusing cross-version substitution, exact one-file repair and seven-file re-download via real Settings controls (docs/77 follow-up). Approved-pack/device acceptance pending.
- [ ] **SRC** 4.8 Browser run against golden composites at phone scale `V` — Docs/76: 29 exact app cases, 58 comparison frames at 320/390px plus six repeated-swap/cold-cache frames; all whole and collar/waist/foot crops within declared tolerance. QA-only, no approved pack, actual phone or owner visual acceptance.
- [ ] **EXT** 4.9 Art lead remaining work `V` — 57/84 reviewed; tops 5/16, layers 0/16; T07 and T14 blocked
- [ ] **OPEN** 4.10 Owner reviews and promotes a bounded art subset `N` — start with footwear 16/16, bottoms 16/16, supplement 20/20; zero packs promoted today

## Gate E

- [x] 5.1 Deterministic adapter with abstention and up to three alternatives `V`
- [x] 5.2 Style recipes encoded `V` — 10 synthetic inspiration cases pass
- [ ] **PART** 5.3 Expand rules (silhouette, formality, texture, pattern, palette) `V` — colorways and fit unverified; explicit optional preferences implemented, no owner ratings yet
- [ ] **SRC** 5.4 Morning flow `V` — Native 390x844 simple complete owned look exposes Wear this before optional style details; data/anchor behavior unchanged. Device and ten real morning choices untested.
- [ ] **SRC** 5.5 Sparse user feedback log (wore, disliked, avoid, favorite anchors) `V` — Explicit private Wearable/Not for me ratings, optional reasons, same-day correction, favorites and opt-in exact avoidance; separate actual worn history. Native Chromium rating, restart and both backup formats pass; real ten-choice ratings and device timing pending (docs/73)
- [ ] **SRC** 5.6 Rules versus own wardrobe `V` — synthetic passes; owner closet absent
- [x] 5.7 Independent audit `V` — 240 drafts, 2,683 combinations, 588 negative mutations
- [ ] **OPEN** 5.8 Owner rates ten real morning choices (target at least 8/10 wearable) `N`

## Gate F

- [x] 6.1 Zero-to-three category targets with owned-complement evidence `V`
- [ ] **SRC** 6.2 76 reference-based specifications with gap/expansion ranking `V` — specCount() = 76
- [ ] **SRC** 6.3 1-3 justified targets with imagery, cues, owned complements `V` — phone UI untested
- [ ] **PART** 6.4 Found-piece check `V` — exact-model verification and store test pending
- [ ] **OPEN** 6.5 Owner tests a real shopping decision `N`
- [x] 6.6 Consolidated (max 2 retailers) and single-store modes `V`
- [x] 6.7 Manual variant-specific offers with availability and provenance `V`
- [x] 6.8 Whole-basket cost (discounts, thresholds, shipping, tax known/unknown) `V`
- [x] 6.9 Existing targets, abstention, owned/hypothetical boundary preserved `V`
- [x] 6.10 Pure offline planner with UI-action tests; no retailer data or checkout `V`
- [x] 6.11 Gap-evidence audit `V` — 750 queries, 372 targets, 200 repair groups
- [x] 6.12 Order-planner audit `V` — 3,000 priced costs, 4,260 partial completions, 601 drafts over 203,310 subsets
- [ ] **PART** 6.13 Native browser run (390 px, modal input, reload, PWA) and a real online order `V` — Actual Chromium 152 Shop 36 checks, 390px comparison/order reflow, found-piece sheet, manual offer/lock/reconsideration, reload isolation; full PWA passes. Actual order, fit/stock and iPhone still pending.

## Gate G

- [ ] **OPEN** 7.1 Region masks and material policy per asset `R` — art side reports 0/90
- [ ] **OPEN** 7.2 Art handoff of masks, palettes, fidelity examples `N`
- [ ] **OPEN** 7.3 App color editor and deterministic mask-blend renderer `V` — only a free-text colorway label exists
- [ ] **OPEN** 7.4 Mask isolation, mixed color, versioning, backup tests `N`
- [ ] **OPEN** 7.5 Owner compares recolor to real photos `N`

## Gate H

- [ ] **PART** 8.1 IndexedDB store, backup/restore, snapshots, conflict and quota guards, PWA, cold offline `V+O` — P0 owner v6 image availability failure after normal metadata edit, five images missing while garment metadata persists, including after navigation. Exact cause and recoverability unconfirmed. Defensive candidate preflights retained image bytes, detaches database-backed handles and preserves photo identity in metadata draft; no published fix. Docs/88 adds explicit fresh read-only local photo audit (original/prepared/history totals, bytes vs decode failures, timeout/cancel), source fault tests passed; actual device recovery and native UI verification pending.
- [ ] **PART** 8.2 Expanded metadata/snapshots/art versions survive migration and backup `V` — Source-verified at 150/100/100 caps; actual Chromium JSON/compact feedback and two pinned QA-only art versions restore every exact canonical field and original/history photo digest (docs/77); native quota limit, approved pack/colorways and device pending.
- [ ] **PART** 8.3 Capacity against real photos `V` — Compact v1 adopted in current source; 20 distinct 2.47 MiB synthetic JPEGs + 20 saved/20 worn: repeated JSON would require 526.75 MiB, compact 49.42 MiB; 20 native decodes/160 exact references, desktop 389 MiB peak RSS. Actual Chromium crossing/auto-export/restore/restart passes; no actual iPhone Files, quota, camera memory or real garment evidence (app/qa/evidence/2026-12-19-compact-capacity.json). Device capacity remains deferred.
- [x] 8.4 Compact backup feasibility `V` — Prior QA prototype retained; separate production compact v1 passes full codec regression, guarded capacity, native restore and exact original/history bytes; docs/72
- [x] 8.5 Release-boundary protection (sticky record marker, prepared-JSON wrapper) `V` — Prior sticky markers 2–4 and formats retained. Docs/81 new learned marker 5, distinct JSON wrapper and compact v3 preserve exact bytes and protect prior readers. Exact deployed v5 synthetic native upgrade, learned write, old reader refusal and forward recovery 4/4; prior snapshots unchanged. No real rollback.
- [ ] **PART** 8.6 Authenticated Safari/standalone launch, native picker, Files restore, airplane-mode writes `V+O` — Owner v6 local model fast, smart crop airplane-mode evidence; full offline background-removal not established. Photo availability fails after edit in same app. Browser/installed mode and exact cause not determined.
- [ ] **OPEN** 8.7 Performance on target iPhone `N`
- [ ] **PART** 8.8 Accessibility `V` — 27 native Chromium checks: real keyboard tab navigation/search/dialog trap and Escape return; catalog subtype and optional select retain focus (queued toggle race corrected); enlarged computed text 200% at 320/390px on four tabs, intake, filter and settings; corrected header clipping and Style view overflow; empty/sample and storage/image failure states, visible morning primary action; exact synthetic record unchanged. Five source-level contrast pairs. Synthetic CSS stress is not native browser zoom/VoiceOver/iPhone; device and screen reader acceptance still pending.
- [ ] **PART** 8.9 Release inputs reproducible `V+O` — Exact v5 befdda3a25abdce9827e deployed/recovery archive verified previously. Docs/82 candidate 6d9f207d644d79948b73 / 19.9 MB pack with exact upstream notices rebuilt byte-identically; 18 local archive member hashes verified; max asset below provider documented cap. Exact native upgrade passed. Docs/83 separate owner-private synthetic Site delivered all 17 canonical files byte-exact (same total and largest file sizes, larger compressed archive) via official service access with correct JS/WASM/text/binary MIME. Docs/84 owner iPhone browser diagnostic screenshot 20/20 passed (aggregate, exact browser/version not inferred); exact current-main rebuild and 18 candidate/8 prior-recovery archive member hashes confirmed. Docs/85 owner confirmed backup and authorized private v6 deployment; same origin/audience, 18 final archive hashes exact; live 16 non-HTML files byte-exact, all 17 MIME correct, root additive host markup only. Actual full runtime model inference, provenance qualification and cross-machine equality pending.
- [ ] **PART** 8.10 Regression on current HEAD `V+O` — Docs/86 defensive candidate source 35/35 commands / 143 PASS lines; alternate Chromium 158 default build 11/11 / 393 checks incl. eight-photo native metadata-edit regression, original/derivative/history bytes and navigation. Docs/88 diagnostic source 35/35 / 144 PASS lines. Docs/89 current crop-local source 36/36 / 145 PASS lines, including actual preview canvas module with injected masks and exact learned crop metadata backups. Docs/90 bounded refinement + automatic plain fallback source 38/38 / 148 PASS lines. Docs/91 category-first quality 39/39 / 150 PASS lines; docs/92 full-height editor 40/40 / 153; docs/93 one-tap prep 41/41 / 158; docs/94 live alpha-aware presentation 42/42 / 162; docs/95 contextual color review 42/42 / 165; docs/96 reviewed silhouette hints 43/43 / 168; docs/97 compact intake review 43/43 / 169. Browser/model files unavailable; native assertions staged but NOT RUN. Exact v6-to-candidate/model-enabled run, hosted CI and WebKit NOT RUN. Real iPhone trial FAIL; no publication.
- [ ] **PART** 8.11 Owner end-to-end trial `O` — Owner v6 real intake trial halted: five garment images unavailable after normal metadata edit. Style also abstains because supposedly optional occasion tags are missing. Resolve storage first, then re-test actual device and revisit tagless styling.
- [ ] **SRC** 8.12 Final review against Design 03 with a11y evidence `V` — Docs/75: 25 local-only visual states compared at 390x844; fixed history image clipping, metadata readability, morning action hierarchy and optional details toggle race; current native UI and prior a11y evidence. Independent review complete; real owner/device visual acceptance still pending.

## Process and audit additions (x.*)

- [ ] **SRC** x.1 CI on every push: Node suite, Chromium and WebKit browser runner `V` — Workflow active; first run 50578103759 none started due to billing. Prior runs 50625583119, 50714038367, 50714671745, 50717837374, 50721056492, 50725225007, 50726892003, 50727713052, 50729457286 and 51176022314 failed for all three jobs; latest returned no step detail, account blocker not shown resolved. Owner-directed local alternate Chromium workaround retained; managed browsers/WebKit and hosted CI not passed.
- [x] x.2 Pin Pillow exactly and commit package-lock.json `V` — Pillow 13.0.0 already used by verified current host; npm lock generated from registry and npm ci passed; no cross-platform byte-equality claim
- [x] x.3 Tag releases or archive the deployed v3 release directory `V` — Prior exact v3 and published v4 recovery archives retained; corrected v5 befdda3a25abdce9827e private deterministic v3 reference/current candidate archive verified and saved (17 members, readback and SHA-256), with independent exact v4 upgrade rehearsal. No public ZIP, no owner records.
- [x] x.4 Request persistent storage and show a quota estimate `V` — Settings reads native origin quota/persisted status, explicit user-click request, low-quota advisory, timeout/denial/unsupported and stale read protection. Chromium native read and injected grant/refusal/no-write tests pass; real persistence is browser-dependent and never guaranteed
- [ ] **PART** x.5 Owner-approved intelligent garment intake and editorial presentation `V+O` — Docs/87: mandatory validated capture/import, automatic crop-local detection/refinement/retry, single-screen editor, fallback-only manual brushes, ranked material/wash-aware color and AI attribute suggestions, standardized editorial layout, zero recurring paid APIs. P0 photo persistence remains release blocker. Docs/89 crop-local geometry and docs/90 bounded mask cleanup plus one automatic plain-background fallback source-tested; docs/91 category-first guided camera and mandatory shared local quality checks with blocked strong refusals, explicit uncertainty and crop-region recheck implemented. Docs/92 full-height preview with crop handles, original/prepared comparison, bounded scrollable tools and persistent apply/cancel, source-tested; native phone gestures/layout unverified. Docs/93 one-tap automatic preparation with one model pass, bounded crop-local fallback, gross source-envelope disagreement and output quality checks, review/undo/cancel, source-tested. Docs/94 live closet and owned Layout: contained photos, read-only all-alpha fit, role-aware responsive grid; source-tested. Historical/sample displays unchanged. Docs/95 contextual visual shades, immediate dominant-tone review after accepted plain/learned cutout and explicit family confirmation, source-tested. Docs/96 approved-cutout silhouette hints (shorts, short/long sleeves) and explicit confirmation/skip, source-tested; docs/97 condensed review with grouped photo/action card, compact confirmed color/category, collapsed advanced detail/matching and reserved save row with required-state reason, source-tested; broader recognition, photometric/orientation correction, fully automatic preparation-to-confirmation flow, robust blur/semantic quality, persistent wash/accent attributes, native/device acceptance and target rates unverified.
