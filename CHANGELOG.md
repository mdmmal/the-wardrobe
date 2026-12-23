# Consolidated production workflow (December 22, 2026)
- Owner approved six milestone-sized development packages, efficient model/reasoning routing, targeted in-package tests and full integration/release gates, one application integrator, isolated art work, and concise repo-based thread handoffs. AGENTS and docs/105 establish the workflow; the 73 acceptance requirements and current P0 priority are unchanged.
- No runtime code, artwork, status counts, deployment, paid usage or existing owner data changed.

# Phase 8 native WebKit recovery review (December 22, 2026)
- Reproduced and fixed a same-revision guarded-recovery race: the write transaction compares the verified damaged record and payload bytes before replacing/quarantining. Native synthetic repair queued just before write is refused; ordinary recovery, migration, retention and history cold reopen pass. No storage-format change.
- Official headless Linux WPE WebKit completed 9/11 persistent-profile scenarios, 288 checks in passing scenarios. Legacy Blob fixture failure isolated to ephemeral contexts; intake synthetic stream and context-offline PWA cold launch still fail. Separate actual origin-only outage PWA 11/11, not airplane-mode or full acceptance. Explicit opt-in diagnostics, no relaxed default CI.
- Docs/104; full source 45/45 / 190 PASS, release ebc9fa9784ec0f1b3a96. Chromium and hosted CI not established; real owner persistence/recovery remains P0. No publication or new owner data.

# Phase 8 explicit photo retention candidate (December 22, 2026)
- Healthy marker-7 settings review proposes only old payloads unreachable from current, archived, prepared, saved/worn and quarantined records. Explicit single-use confirmation, fresh exact-byte and revision validation, atomic root recheck and bounded deletion; no automatic garbage collection or manifest change. Uncertain post-cleanup readback pauses writes.
- Docs/103; 45/45 source commands / 188 PASS lines including pinned prior reader, build ab993d00f7d95e537edc. Fault-injected and action-handler tests pass; native cleanup scenario staged, previous hosted run failed, physical device gate open. No publication.

# Phase 8 immutable photo payload candidate (December 22, 2026)
- Sticky marker 7 separates exact ArrayBuffer payloads from wardrobe metadata, using immutable revision-scoped keys in the same IndexedDB object store. Atomic add + manifest commit, exact reusable payload validation, revision fence, explicit migration from markers 1–6 and guarded marker-6/7 recovery preserve earlier raw records and payloads. Backup formats unchanged.
- Same five-distinct-photo fixture inserts 3,706 photo bytes once, then twelve metadata-only edits submit zero photo bytes versus 44,472 before; genuinely new photo inserts only its bytes. No physical disk or performance measurement. No automatic garbage collection; storage growth and retention policy remain open.
- Docs/102; full source suite 44/44 commands / 181 PASS lines including exact pinned prior marker-6 source, build 521d3ba70786742fbec6. Updated native QA assertions, but both managed browsers and alternate Chromium executable unavailable; prior hosted run failed. No physical iPhone validation or publication.

# Phase 8 guarded photo recovery candidate (December 22, 2026)
- Explicit validated compact/JSON backup recovery only for known marker-6 photo integrity failures. Atomically retain damaged raw record and replace active record with revision-fenced backup; no reset, automatic deletion, downgrade or upload. Cancel, stale revision, duplicate quarantine, quota and interrupted-write faults leave the prior record intact.
- Preserve exact original/prepared/history bytes; fresh verification after recovery, retained-session backup export now uses session copies when durable readback fails. Docs/101: independent immutable payload keys recommended after observing 44,472 logical photo bytes submitted over 12 synthetic metadata edits; not yet implemented.
- Full source 44/44 commands / 178 PASS lines; candidate build 4580affd3b14548ecf38. Native cold-recovery tests staged; Chromium executable absent, WebKit and actual iPhone recovery not verified. No publication; P0 remains open.

# Phase 8 binary photo persistence candidate (December 22, 2026)
- Store exact deduplicated ArrayBuffer photo payloads with MIME and SHA-256 in one atomic sticky marker-6 record, same IndexedDB version/key, explicit-save-only migration from markers 1–5. Preserve logical photo/backup formats, live preview identity and exact original, prepared and historical bytes. Check raw table on read and retain post-commit verification/session backup guard.
- Docs/100; 44/44 source commands, 174 PASS lines, pinned prior-source load/write refusal and no data change; 12 successive metadata-only edits across fresh storage connections with five distinct synthetic storage photos. Candidate build e29f57870998c6b84112; fixed pre-existing intake QA parse error and added QA syntax gate. Native Chromium executable missing; WebKit/published-v6 upgrade/device and cold-corruption recovery not qualified. No publication; P0 remains open.

# Phase 2 real-photo evaluation and persistence safeguard (December 22, 2026)
- Replaced illustration accuracy evidence with external genuine-photo exploratory benchmark (218 annotated scenes, 238 catalog images). Same frozen prompts/model; 95/162 scene context, 62/162 paired segmentation-mask and 189/238 catalog subtype first ranks; unknown rejection not qualified. Aggregate evidence only, no photos, no production recognition. Cropped references require confirmed cropped length, not boxy fit alone.
- Owner recording reproduces metadata-only fit edit failure. Fresh readonly save verification compares all original/derivative/history bytes; unverified successful commit retains session copies, pauses writes, and offers separate private backup. Fault-injected same-length unrelated photo corruption regression. No proven iPhone fix, no migration or release.
- Docs/99; full source 44/44 commands, 172 PASS lines. Native Chromium/WebKit and exact v6 upgrade not run (managed binary unavailable); physical owner trial remains failed.

# Phase 2 local fashion recognition evaluation (December 22, 2026)
- Isolated pinned FashionCLIP quantized vision/text encoders and fixed prompt bank; actual local CPU and single-thread Node WASM vision inference. All 84 non-private catalog cells ranked: 76/84 first, 84/84 top three; 21 close margins, illustrated sleeves 13/13 and collars 10/13 first. Not real-photo accuracy or phone performance.
- Role/view/field frozen calibration versus disjoint holdout protocol, duplicate identity/exact-byte protection, label coverage, explicit unknown/margin abstention, private aggregate evidence, no model or bank in production. Research appearance prompts do not infer fibers/wash process.
- Docs/98; source 44/44 commands / 170 PASS lines, unchanged PWA 8c694231b2cbbd1a80d6. Local browser installation HTTP 403; previous hosted run 51179787448 failed all three jobs. Owner persistence blocker open; no release.

# Phase 2 compact intake review (December 22, 2026)
- Group photo preview and preparation actions; a compact category select after photo acceptance, confirmed color swatch with Change color, garment type/hint, and one disclosure for fit, occasions, attributes and visual matching. Photo options exposes retake/replacement, with mandatory quality and refusal review outside it. Confirmed sleeve hint no longer opens advanced fields.
- Reserved nonoverlapping bottom Save/Save & add another row, required-field/quality reasons, modal inertness, stable focus keys, narrow-width reflow; unchanged canonical save guard and photo/history/storage semantics.
- Docs/97; full source suite 43/43 commands, 169 PASS lines, local build 8c694231b2cbbd1a80d6. Actual native UI checks staged, not run. Prior hosted run 51176022314 failed all three jobs; browser binary unavailable. Physical phone compactness and persistence remain unverified; no publication.

# Phase 2 reviewed silhouette garment-detail hints (December 22, 2026)
- Bounded accepted-cutout geometry suggestions: short/long sleeves and short two-leg shape (Shorts) only; symmetry, connectedness and shape abstentions, no classification or material claim. Shared pixel read with color review; compact explicit confirmation or Skip, stale view/category invalidation, recorded subtype/field/mapping takes precedence. Existing canonical detail only on explicit Save; no photo, schema, history, art or API change.
- Docs/96; full source suite 43/43 commands, 168 PASS lines, local PWA build 40f4a9b40c6ae438d543. Native silhouette assertions staged, not run. Previous hosted run 50729457286 failed all three jobs; browser files unavailable. No owner/device acceptance or publication.

# Phase 2 contextual photograph color review (December 20, 2026)
- Contextual Lab shade references and one candidate per existing family: both reported denim sample hex values rank Denim first; no opposing Forest suggestion. Known jeans/denim and leather/suede use appearance shades, not inferred fiber, wash or exact colorway. Separated closest match cue, no forced selection.
- Immediate dominant-tone review after an accepted plain or learned cutout, multi-color/tie/distant abstentions, compact manual palette and sampler fallback, exact view/context lifetime. Confirm only canonical family; no schema, photo, history, art or API change.
- Docs/95; final source suite 42/42 commands, 165 PASS lines; local release c59bdb1ebf992980f473. Native plain/learned assertions staged but not run; prior hosted CI failed; iPhone persistence and visual acceptance remain blocked. No publication.

# Phase 2 / 3 read-only editorial garment presentation (December 20, 2026)
- Live closet and Style Layout contain full photo rectangles; approved 512×640 cutouts use bounded all-alpha foreground envelope scaling, neutral stage, role-specific margins and responsive expanded layout sizing. Decline ambiguous/invalid alpha and clear fitted geometry on original fallback. No RGB edits, re-encoding, data writes, schema or historical/sample layout changes.
- Docs/94; source suite 42/42 commands, 162 PASS lines; local build 99eb3802c27b225734d2. Native resize/containment assertions staged but not run, prior hosted CI failed, iPhone persistence and actual visual uniformity remain unverified. No publication.

# Phase 2 / 8 one-tap automatic preparation (December 20, 2026)
- Primary Prepare automatically action in intake and editor: selected-region quality preflight, one installed-model inference, tight aspect-preserving cutout, independent clear-source envelope/area disagreement check, one strict local alternate when supported, independent alpha/pair output gate, pink review, explicit Apply and exact undo/cancel. No automatic download, upload, schema change or wardrobe write.
- Docs/93; default source suite 41/41 commands, 158 PASS lines; local candidate build 52aa5b3662c40de6981e passed. Real learned inference, native gestures/QA and iPhone persistence recovery not verified; previous hosted workflow failed. No publication.

# Phase 2 / 8 full-height photo editor (December 20, 2026)
- One large original/crop/prepared stage, bounded tools pane, persistent Apply/Cancel and pink-mask inspection, direct eight-handle and move gestures with fine sliders retained. Draft-only gesture, whole-percent v1 geometry, preserve untouched derivative; active cutout locks crop/rotation until explicit background restore or reset. No schema, art or storage changes.
- Docs/92; full default source suite 40/40 commands, 153 PASS lines, production bundle build passed (local candidate 49ea5550d6b199396e2a). Source geometry/raster and actual VM handler tests, including cancel, no-op and incomplete-drag guards. 390×844 native assertions staged but not run; browser executables unavailable, previous hosted run failed. No publication or owner iPhone recovery claim.

# Phase 2 / 8 category-first garment intake and quality assessment (December 20, 2026)
- Promote the existing guided camera as the primary category-first capture route; both import and camera use bounded local quality checks. Clear framing proceeds, uncertain framing requires explicit review, strongly evidenced competing objects/edge contact block saves, no-detail/tiny images decline without replacing an accepted original. Crop acceptance rechecks selected rotated source coordinates, preserving prior framing on refusal; unchanged historical/metadata-only edits remain independent.
- Docs/91; default source suite 39/39 commands / 150 PASS lines, including actual synthetic canvas quality and UI action gating. Native browser/model assets unavailable, native fixtures staged but NOT RUN; no real-world blur/classification/accuracy or persistence claim. No release.

# Phase 2 / 8 bounded smart mask repair and automatic alternate (December 20, 2026)
- Fix a failing-first edge-speck mask case with conservative detached-region cleanup: protect substantial, connected, nearby, interior and strong predicted detail and the envelope between paired shoes. Keep competing-object and edge checks; refuse excessive distributed noise instead of discarding fabric.
- One stricter local plain-border alternative after weak or unstable learned output only, using the selected crop, separate temporary preview, correct plain provenance and the same mandatory removed-area review. No alternate on edge/competing/invalid-mask refusal; no retry loop, upload or automatic persistence.
- Docs/90; full default source 38/38 / 148 PASS lines. Synthetic mask truth and canvas quality checks passed; injected-worker native assertion added but not run, model/browser binaries unavailable and prior CI run failed. No real-world accuracy, P0 recovery, model/device or publication pass.

# Phase 2 / 8 crop-local smart foreground correction (December 20, 2026)
- While P0 photo persistence awaits native/device validation, corrected the independently reproduced crop defect without changing data/schema or publishing. Smart inference and pink/transparent previews share the selected rotated image rectangle; suggested crop composes local margins into absolute percentages, never expands user trim. Keeping background restores prior framing. Existing reviewed derivatives unchanged.
- Failing-first synthetic pixel test reproduced 52,356 outside-region pixels supplied to previous inference path. Actual shipped preview module now passes all four asymmetric rotations, bounded crop/invalid geometry and original byte checks with injected masks. JSON/compact learned crop metadata preserved. Full default source 36/36 / 145 PASS lines. Native model assertions added, not run (browser/model files unavailable); prior hosted run failed. Actual model accuracy, iPhone persistence/recovery and deployment remain unverified. See docs/89.

# Intelligent intake decision and read-only photo diagnostic (December 20, 2026)
- Owner direction recorded in docs/87: mandatory capture/import validation, automated crop-local cleanup and presentation, single-screen editing, manual brushes only as fallback, material/wash-aware ranked suggestions, editorial layouts and free AI/no recurring paid APIs. Acceptance targets provisional; no automatic recognition or redesign completion claim.
- Docs/88: explicit Settings photo audit checks a fresh readonly storage snapshot, distinguishes byte-read failure from decode failure across originals/prepared/history, supports timeout/cancel, never writes, restores or uploads. Source 35/35 / 144 PASS lines; browser executable missing, native assertions added but not run. Existing device failure remains open; no publication or schema/art changes.

# Phase 2 / 8 owner v6 release-blocking photo incident (December 20, 2026)
- Owner real iPhone trial: five visible garment images became unavailable after a metadata-only edit, including after tab navigation; records remained. Withdraw overall intake pass, prioritize data safety. No personal data or screenshots committed. Docs/86 records separate crop-local, shoe/mask, color ranking and missing optional occasion concerns.
- Defensive candidate preserves existing photo identity during metadata cloning, independently materializes readable database-backed photo bytes, refuses incomplete/unreadable retained photos before a write, and refuses truncated backup payloads. No schema/marker or live Site change; actual iPhone cause and recovery unproven.
- Failing-first source fault reproduced missing pre-write protection. Candidate source 35/35 / 143 PASS lines; alternate local Chromium 158 default source a9446c6dbd2259bc0aea, 11/11 / 393 checks including eight-image native metadata edit, exact unrelated/history photo bytes and navigation. Optional model build, exact v6 upgrade, WebKit, hosted CI, and physical recovery not run. No publication.

# Phase 2 / 8 owner-authorized optional local model private release (December 20, 2026)
- Owner confirmed fresh private backup and authorized update. Exact v5 hosted source and unchanged manifest checked; exact new 18-member archive reverified then published at same private origin as version 6 (build 6d9f207d644d79948b73). Owner-only access preserved; no closet data or source/art behavior changes.
- Official service-access delivery: all 17 canonical responses HTTP 200/correct MIME; all 16 non-HTML assets exact, root retained original bytes plus host augmentation. Docs/85. Actual iPhone activation, learned model download/inference and real garment acceptance pending. No downgrade after protected learned writes.

# Phase 8 owner iPhone synthetic transport acceptance (December 20, 2026)
- Owner screenshot reports 20/20 complete on iPhone for separate private transport probe (16 static checks, nested imports, module worker and trivial WASM, CacheStorage and scoped cache-only fetch). Not actual ONNX model inference or confirmed installed/standalone Safari.
- Latest main opt-in candidate rebuild matches exact prior 17 files; reverified 18-member candidate archive and 8-member exact v5 recovery archive. Live v5 and owner-only policy unchanged. Docs/84; fresh private closet backup and explicit owner-authorized deployment required before real intake retest. No app source or screenshot committed.

# Phase 8 isolated private static transport validation (December 20, 2026)
- Independent owner-private synthetic diagnostic published with same 17 static asset sizes (33,071,363 raw bytes); 18 archive members hash-verified, compressed archive larger than candidate. Actual authenticated service transport delivered all 17 canonical assets exactly, including correct JS/WASM/text MIME, nested paths and canonical HTML redirect. No Wardrobe QA, model binaries, user data or live Site changes.
- Docs/83 and HTTP evidence; signed-in Chrome/iPhone worker/cache suite NOT RUN (cloud browser reached ChatGPT login). No app source change, no new app regression claimed. Next: owner iPhone browser diagnostic (20 checks), then release decision and real garment testing.

# Phase 2 / 8 model distribution notices and static preflight (December 20, 2026)
- Pinned exact upstream U2NET, rembg and ORT 1.31.1 licenses/full third-party notices; reproduce and present the integrity-verified combined notice offline. Unmodified runtime/model bytes, optional download and original protections unchanged. Explicit model-conversion/training-data qualification; no commercial clearance claim.
- New candidate 6d9f207d644d79948b73 / 19.9 MB pack reproduced byte-identically; 18 local archive member hashes verified, max file below documented Cloudflare limit. Source 35/35 / 142 lines; alternate Chromium 11/11 / 389 checks, native optional candidate 10/10, exact v5 upgrade/recovery 4/4. Docs/82; actual private-host MIME/delivery, iPhone and owner acceptance remain pending. Live v5 untouched.

# Phase 2 optional local smart preparation candidate (December 20, 2026)
- Integrated pinned local foreground model as explicit 19.5 MB download, independent integrity-checked offline cache, full-original crop/undo and reviewed smart cutout. Distinct learned provenance and sticky record marker 5 / JSON wrapper / compact v3; manual controls, originals and snapshots retained. No model binaries, private photos or release publication.
- Exact candidate f1a41d542338dc53486f repeated byte-for-byte; 35/35 source commands / 142 PASS lines, alternate Chromium 11/11 / 389 checks, optional model native 9/9, exact published-v5 migration/rollback-refusal/forward recovery 4/4. Docs/81; distribution notices, hosted static compatibility and real iPhone acceptance remain pending.

# Phase 2 learned foreground feasibility (December 20, 2026)
- Owner v5 recovery and color sampling work; tag-based suggestions are not photo recognition. Local U2NETP WASM research isolates private screenshot excerpt qualitatively; five synthetic masks 98.0–99.6% IoU, crop containment, two refusal cases, warm offline/cancellable worker. No owner photos or model/runtime binaries committed.
- Tag-free silhouette retrieval indexes 20/21 padded trusted cells, correct top broad role 3/5, both shoe cases confused with an accessory; not ready for automatic recognition. Unchanged production: 34/34 source commands / 141 PASS lines, Chromium 11/11 / 389 checks. Docs/80; no deploy/schema/art changes or iPhone model acceptance.

# Phase 8 owner-authorized corrected private v5 release (December 20, 2026)
- Owner confirmed backup and update. Exact previously published v4-to-v5 synthetic migration 7/7, v3-to-v5 recovery rerun 8/8. Original, prepared and snapshot byte hashes unchanged; native mobile-context touch on the existing prepared photo verified.
- Private recovery archive saved and 7 candidate files plus unchanged Site manifest byte-verified. Native owner-only v5 publication succeeded at unchanged origin, build befdda3a25abdce9827e. Actual iPhone activation and Stage 3 acceptance pending.

# Phase 2 / 8 first iPhone intake corrective candidate (December 20, 2026)
- First owner garment save passed; crop, overlay, removal, sampler and reference acceptance not met. Fixed clipped preview, added boxy guide, direct touch/visible sampling, explicit reversible contrast crop/removal and bounded type-only reference options. No schema, original-photo, art or live release changes.
- Source 34/34 / 141 PASS lines, alternate Chromium 11/11 / 389 checks, exact v3/candidate native rehearsal 8/8. Docs/79 documents evidence and limitations. Candidate befdda3a25abdce9827e unpublished; backup/authorized update and owner retest required.

# Phase 8 owner-authorized private iPhone trial release (December 20, 2026)
- Owner reported baseline initial iPhone check passed and authorized current release. Reconfirmed owner-only Site policy, matched all seven old Site files to the pinned prior archive and all seven replacement files to the tested private candidate and independently built latest source. Reopened deployment archive; exact seven production files plus unchanged hosting manifest only. Native private publication succeeded at unchanged origin (current build ca66f422e74fd23cf72e); no expanded art, access-policy change, storage reset or source behavior change. Activation and real iPhone trial remain pending; no downgrade after protected writes.

# Phase 8 current private recovery archive refresh (December 20, 2026)
- Rebuilt exact pinned prior v3 and latest source 2fb4d24 from clean copies; current seven production files byte-identical across clean and current builds. Fresh source 34/34 / 136 PASS lines, exact reader/worker simulations, alternate Chromium 152.0.7977.0 11/11 / 372 checks, actual exact-release recovery 8/8.
- Private new ca66f422e74fd23cf72e recovery archive saved, 17/17 ZIP members independently reopened, 14 production files exact, deterministic second ZIP and six intentional invalid-input refusals. Docs/78. Existing private Site/art/runtime unchanged. 8.9 local checkpoint complete but PART until deployment/device acceptance; no new independent feature work justified; next real owner/device/trial and approved art gates.

# Phase 3/4 historical cache recovery regression (December 20, 2026)
- Extended native history runner: corrupt old shared master while newer cached master is valid; old history refuses substitution, actual Settings repairs only one old file; real confirmed old-cache removal and exact seven-file re-download restore old Saved/Worn golden replay with zero offline requests or wardrobe writes. Eight check groups / 15 frames, no browser errors. No runtime, art approval, schema or release changes; docs/77 follow-up.

# Phase 3 exact art-history version replay (December 20, 2026)
- Real browser regression first reproduced a missing historical-art explanation; added a scoped caption in existing look detail. Pinned v0.5/v0.6 QA-only versions, actual garment remapping/Save/Wear/reuse, two saved and two worn records, both native restore formats and cold cached replay verify exact old/current links and original photo digests; absent old metadata/bytes fail closed, never substitute the identical current recipe. 3 independently composited case/version instances, 10 history golden frames, six check groups; no artwork bytes or approvals added.
- Source 34/34 / 136 PASS lines, alternate Chromium 152.0.7977.0 11/11 / 372 checks, exact v3/current release rehearsal 8/8. Release ca66f422e74fd23cf72e, QA 4800a8a5b7c2e93721d8; docs/77. Item 3.6 SRC, approved-art/owner/device still pending. Next independent item 8.9 refresh private candidate/recovery archive, no publication.

# Phase 4 independent art phone golden QA (December 20, 2026)
- Pinned v0.6 source read-only; 29/29 pixel-exact native compositions across 90 parts, 17 historical hashes matched. Actual isolated QA-only app rendered all exact cases at 320/390px (58 frames), plus six repeat swap and cold art-cache checks; all crops pass, exact originals and record preserved when art unavailable. No production changes, no new art bytes, no owner art approval.
- 34 source commands / 136 PASS lines; full alternate Chromium 152.0.7977.0 11/11 / 372 checks, same release 68e3cbe0aa30da25b64c / QA 0e87082a1b5a0f1d8b64; exact release rehearsal from prior unchanged shell, not rerun. Docs/76; item 4.8 SRC, 4.3 PART; next independent assignment 3.6 exact historical art-pack replay across versions in actual browser.

# Phase 8 final Design 03 application review (December 20, 2026)
- Compared 25 local-only sample, empty, owned and contextual states with approved Design 03 at 390x844 (docs/75). Fixed clipped/blank saved and worn garment-layout imagery and joined metadata; restored normal-text morning primary action before optional details without removing warnings or pieces. Full native run exposed queued details-toggle race, reproduced deterministically and fixed open-state/focus preservation. Frozen design, art, records and originals unchanged.
- Source 34/34 / 136 PASS lines; full alternate Chromium 152.0.7977.0 11/11 / 372 checks (66 Looks, 27 Accessibility); exact production rehearsal 8/8 on isolated rerun, initial concurrent run timed out at forward recovery after 6 checks (both JSON reports retained, cause not proven). Release 68e3cbe0aa30da25b64c, QA 0e87082a1b5a0f1d8b64. No publication or device/owner approval. Item 8.12 SRC; next independent pinned art QA at phone-sized viewport (4.3/4.8), no approval or merge.

# Phase 8 native accessibility regression (December 20, 2026)
- Reproduced and fixed catalog select focus loss on rerender (stable field IDs), clipped header workspace/settings at doubled text, and Style view-control overflow at 320px. Runtime-only CSS permits safe reflow; approved design template, data, images and art unchanged.
- Added permanent isolated Accessibility browser scenario: real keyboard Enter/navigation/search and modal trap/return, native select change, 14 computed-font 200% layout stress states at 320/390px, exact record and original photo-byte preservation. Synthetic CSS stress, not actual zoom/VoiceOver/iPhone.
- 34 source commands / 136 PASS lines; alternate Chromium 152.0.7977.0 11/11 / 361 checks (21 Accessibility); exact production update/rollback rehearsal 8/8 on release 2406a63d3a82b59685e8 (QA 875a136878ac9abd600b). Evidence in app/qa/evidence; no publication. Hosted CI, WebKit and target device remain pending. Next independent assignment: final Design 03 consistency review (8.12).

# Phase 2 advanced closet browsing (December 19, 2026)
- Completed item 2.3: existing category chips/search and grid preserved; optional filter sheet combines recorded type/cut/material/color/availability/actual shoe model and mapping status. Model choice is case/space-normalized recorded metadata, never inferred from reference. Unrecorded vs Other, explicit legacy/registered/missing-or-stale artwork/reference-only/unmapped cases, active/archive and sample isolation, cancel/apply/reset, selected color swatch and honest no-results. Filters are session-only, with no wardrobe, snapshot, backup, schema or art writes.
- 34 source commands / 136 PASS lines; full alternate Chromium 152.0.7977.0 10/10 / 340 checks (38 Catalog, 23 new checks incl. focus, 320px reflow, exact native no-write/byte preservation), plus exact prior/current release 8/8 on new build 07c354ff893ec42318f0 (QA 28930ed6c6e357a8175c). Prior private archive is a historical checkpoint, not this build; no publication. Gate B/H real device/closet, WebKit, hosted CI and art remain pending. Next independent assignment: Phase 8 item 8.8 native keyboard and text-scale accessibility audit of approved Design 03.

# Phase 8 exact release recovery rehearsal (December 19, 2026)
- Executed actual pinned v3 and current production bundles on a disposable loopback Chromium context; 8/8 native checks include mixed-rollout failure, staged update, no migration write, offline feedback marker 4, exact v3 refusal, forward recovery and sticky clear. No changes to application source, schema or production hosting.
- Rebuilt current seven-file candidate fb893a7e2b9ab1dc6672 byte-identically; private verified archive includes exact prior v3 and current candidate, manifest and recovery evidence. Saved privately, no bundle uploaded to GitHub. 33 source commands / 135 PASS lines; full Chromium 152 10/10 / 317 checks plus 8 exact-release checks; host CI/WebKit, actual device/real closet and art pending. Docs/74. Next independent item: Phase 2 closet browse facets (2.3), preserving Design 03 and quick intake.

# Phase 5 private outfit feedback (December 19, 2026)
- Explicit Wearable/Not for me ratings, optional reasons, same-day corrections, favorite anchors, approximate decision timing and an opt-in preference toggle. Exact occasion/slot/garment revision/tuck avoidance and preference ordering only within checked candidates; immutable saved/worn snapshots and shopping unchanged. Sticky storage marker 4 and distinct feedback JSON/compact wrappers prevent older readers silently dropping feedback; prior feedback-free variants remain compatible.
- 33 source commands / 135 PASS lines; alternate Chromium 152.0.7977.0 10/10 / 317 checks (39 Matcher, 93 Intake, 61 Looks, 11 PWA). Exact ca7b271 prior readers refuse new protected formats; native restart, clear and both restores preserve canonical history and photo bytes. Synthetic only; real morning choices, device, WebKit and hosted CI remain pending. Docs/73. Next independent assignment: private release archive/rollback rehearsal and owner-trial readiness, without deployment or physical validation.

# Phase 2 preparation retry and image-resource lifetime (December 19, 2026)
- Reproduced a real Chromium failure on parent a01fb8c: cancelling a stalled preparation decode left its Image source attached. Introduced private decoder leases (independent of retained preview URLs), 30-second bounds on decode/encode/verified preparation, explicit cancel/retry, cleanup of editor/sampler/review canvases and scratch/context on failures, and stale completion guards. Reopened accepted derivatives remain byte-exact; no changes to crop/cutout heuristics, original bytes, schema, backup, art or design. Native failure injection exercises delayed decodes, encoder cancellation/timeout, retry and second accepted-cutout decode failure; actual iPhone engine/memory not proven.
- 32 source commands / 133 PASS lines; current alternate Chromium 152 10/10, 296 checks (93 Intake, 61 Looks including compact capacity, 11 PWA). Source release 8057a37859b520b8ccc2 / QA 91cb02dfcda6d91f122d, synthetic evidence app/qa/evidence/2026-12-19-intake-lifetime-chromium152.json. Hosted CI billing, WebKit, physical photos/picker and owner acceptance remain deferred; no release publication. Next independent assignment: Phase 5 sparse local outfit feedback/owner trial measurement.

# Phase 8 compact backup adoption (December 19, 2026)
- Production compact v1 exact-byte deduplication, automatic compact fallback above legacy JSON cap, explicit compact export, dual JSON/binary restore and 100 MiB file guard. Sticky IndexedDB record marker 3 for compact-dependent writes prevents older-reader access; schema 3 and database version 1 unchanged, exact prepared/history bytes retained. 31 source commands / 130 PASS lines; full alternate Chromium 152 10/10 / 284 checks (61 Looks, 11 PWA); prior main v2 and pinned deployed v3 reader tests pass.
- 20 × 2.47 MiB synthetic JPEGs with 20 saved and 20 worn: logical JSON 526.75 MiB versus actual compact 49.42 MiB; 20 native decodes, 160 exact references, 389 MiB desktop peak. Actual Chromium wear crosses old cap, automatic compact export and explicit restore/restart preserve history and sticky marker. No hosted CI/WebKit, real-device or live release claim. Docs/72; next preparation retry/resource lifetime, then sparse outfit feedback.

# Phase 8 browser-storage protection and capacity diagnostic (December 19, 2026)
- Settings shows separate native origin storage quota/persistence estimates, low-capacity warning and explicit storage-protection request; no implicit permission request, writes, auto-deletion or new schema. Unsupported/denied/timed-out and stale-result cases covered. 30 source commands / 126 PASS lines; full alternate Chromium 152 10/10 / 273 checks (including 50 Looks and 11 PWA), native read plus injected grant/refusal. Host CI billing and actual WebKit/iPhone remain blocked.
- Distinct 20 × ~2.47 MiB synthetic JPEG closet: 65.84 MiB JSON before history, 98.76 MiB with two saved and one worn; next worn safely refused. Full desktop restore verified 20 distinct native decodes and all 30 exact photo references; combined peak 710 MiB; neither phone quota nor memory proven. Evidence in app/qa/evidence. Existing format/100 MiB cap retained. Next: bounded compact/deduplicated backup and write guard compatibility validation ahead of baseline trial, then preparation retry and feedback.

# Current native browser recovery (December 19, 2026)
- GitHub CI run 50578103759 started no jobs: account locked due to billing; no hosted assertions. Playwright download blocked locally, so temporary registry-installed Chromium 152.0.7977.0 (not the pinned 151) and explicit QA executable option enabled actual localhost testing. First run 9/10, stale invalid-image assertion fixed (plus separate damaged PNG case); same corrected revision passed 10/10, 265 checks incl. 81 intake and 11 PWA, actual IndexedDB v2 marker and photo/history persistence. Full synthetic JSON evidence in app/qa/evidence/2026-12-19-chromium152.json. WebKit/iPhone/owner, production artifact and approved art acceptance remain open; no release update.

# Validation workflow and status consolidation (December 19, 2026)
- Independent audit adopted: main push/PR CI for all source tests and isolated Chromium/WebKit, synthetic JSON only; pinned Pillow and generated npm lock; sorted filesystem-derived build inputs. Local locked install and all 29 source commands (123 PASS lines) passed; seven-file release 86e2962ba49e45b6c677 repeated byte-identical on this host. Local Playwright download blocked; hosted CI results pending, no device claim.
- One status source plus generated checklist retains 73 requirements and four process items; mark rollback fence SRC until actual current IndexedDB; aggregate source failures and stop on stale build. Owner-approved scope reconciled; repo observed public, no visibility change/publication.

# Phase 2 still-photo format and decode boundary (December 19, 2026)
- App-only JPEG/PNG/WebP actual container type, dimensions and bounds before mandatory native decode; generic MIME normalized byte-exactly; conservative still-only fallback, timeout cleanup, failed replacement retains accepted framing/original and other details, complete prepared PNG check. 25 valid cases, 20 pre-decode refusals, 1,500 bounded mutations, native Canvas EXIF dimensions, exact backup and full source suite passed; current native Chromium 0/10 NOT RUN. Docs/71. Existing records and historical pilot unchanged; no schema, art or live release changes.

# Phase 8 release compatibility and rollback boundary (December 19, 2026)
- Reproduced exact deployed v3; older backup reader silently drops prepared photo views. Fence new prepared data via sticky envelope version 2 (IndexedDB version and state schema unchanged), prepared JSON wrapper refused by v3; updated reader accepts prior variants, plain backup remains compatible on verified fixture. Exact history/original/derivative bytes, staged writes, dual-release worker simulation and reproducible seven-file build passed; native 0/10 NOT RUN. Docs/70. Forward-compatible recovery required after protected writes, no publication/art merge.

# Style and shopping evidence audit (December 19, 2026)
- Rules-2 requires recorded refined sneaker height, checks all selected accent colors, discloses unspecified pattern/length and prevents Other/missing metadata from multiplying Shop opportunities or distinguishing duplicate shoes. 240 synthetic style drafts, 2,683 independent combinations, 588 constraint mutations and 750 Shop queries; prior rules-1 history retained, no storage/art/release changes. Full source suite pass; current native browser 0/10 NOT RUN. Gate E/F actual owner usefulness and device validation remain open. Docs/69.

# Consolidated shopping independent audit (December 19, 2026)
- Correct conservative order minimum/free-shipping outcomes for uncertain basis or missing prices, and prevent possible same-retailer/title duplicate purchases when optional URL absent. Independent 3,000 fully priced costs, 4,260 sampled partial completions, 601 drafts / 203,310 subsets passed; full source and actual UI-action VM regressions pass. Native browser 0/10 NOT RUN. Docs/68. No layout, schema, art or live release change.

# Offline artwork interruption and version recovery (December 19, 2026)
- Fix rejected-response body cleanup, nonblocking streaming byte-cap rejection and failed-network abort. Actual 31-file v0.6 and 7-file v0.5 QA subsets: missing-only resume, corrupt/evicted-file repair, quota-interrupted retry, 18/18 native offline pixel hashes match independent evidence, exact history/version isolation. Simulated storage/transport; full source tests pass; native browser 0/10 NOT RUN. Docs/67. No owner approval, art merge, schema or deployment change.

# Reference-equivalence conflict guard (December 19, 2026)
- Reproduced invalid slim/wide art confirmation. Reject explicit shape/construction contradictions at candidate and runtime resolution, include cut in form metadata, disclose specific conflicts and preserve manual reference/old link/actual photo history. Full source tests and all 17 pinned v0.6 native/owned resolver cases pass. Current native browser 0/10 NOT RUN, no owner approval/import/release. Docs/66.

# Art v0.6 handoff compatibility (December 19, 2026)
- Fix narrow exact full_tuck case ID validation and browser lookup; respect prepared-candidate diagnostics and reject non-reviewed assets at subset preflight. Prior v0.5 metadata retained; 30 verified parts, all 17 newly reviewed exact native comparisons and synthetic owned resolver/key tests passed. QA excluded from production, no art import or owner approval. Full source pass, native Chromium 0/10 NOT RUN. Docs/65. No design, storage, history or live release change.

# Suggested crop checkpoint (December 19, 2026)
- Optional full-original, rotated-axis crop suggestion with bounded retained margins/outward rounding, preview/undo, refusal and explicit acceptance; preserves current derivative until apply and original indefinitely. Twenty expected synthetic suggestions across four rotations, eight refusals and identical-pixels invisible-sleeve limitation; source/native Canvas tests pass, browser/iPhone/owner pending. No schema, art or release change. Docs/64 tracks evidence/next gate.

# Cutout ambiguity and removal review (December 19, 2026)
- Two specific synthetic false candidates now refused; added exact removed-pixel inspection separate from exported image, Apply blocked during inspection, previously accepted derivative reopens and applies unchanged without regeneration. No schema or UI redesign. Known-mask 7 exact/7 declines/2 incorrect review-only on initial 16; six extra cases include deliberate false refusal, four more shoe board cells declined. Source suite pass, current browser/device/owner pending. See docs/63. No deployment/art merge.

# Current release-input review (December 19, 2026)
- Rebuilt default private candidate twice with all seven files byte-identical; worker integrity, no compact experiment/disposable QA code or expanded art in the default production shell; focused PWA test and current source suite pass. Native browser unavailable, owner acceptance deferred; no runtime/deploy/storage change. Docs/62 records hashes, candidate restrictions and next test gate.

# Latest QA checkpoint — compact backup feasibility (December 19, 2026)
- QA-only bounded binary container, exact-byte deduplication, manifest/payload checksums, schema-1/2/3 JSON import and legacy re-export within existing limits; 92-reference mixed and 254-reference growth synthetic workloads. Fresh file-backed Node restore peak 448 → 173 MiB, mixed file 90.8 → 29.3 MiB. Tests and reproducible commands in docs/61. No production format, cap, store/UI, art or private deploy change. Older reader rejects binary; native/device/rollback proof pending.

# Change ledger — The Wardrobe

## Accessibility source hardening (2026-12-19)
- Preserve visible logical focus across rerenders, correct close-already-closed dialog focus steal, modal tab and return, focus-safe feedback, semantic choice labels and narrow-screen control wrapping. Five selected source contrast checks and deterministic focus/actual UI-handler tests pass; full npm suite passed. Native 320px/browser/iPhone/VoiceOver NOT RUN. No redesign or deployment. See docs/60.

## Storage and backup resilience (2026-12-19)
- Compatible chunked JSON export/import, photo contribution budget, exact-byte restore reuse within one validation, cancellable progress and actionable quota/transaction failures. 150/100/100 synthetic fixture and 1,051 exact references pass; near-cap 94.6 MiB export peak Node RSS reduced from 619 to 228 MiB, combined restore still ~585 MiB (not iPhone evidence). Bidirectional prior/current backup compatibility passed. Full source suite passed; native browser NOT RUN. No schema/limit change, data deletion, art import or deployment. See docs/59.

## Art v0.5 handoff readiness (2026-12-19)
- Read-only pinned manifest audit: 59 assets, 153 parts, 311 exact cases; previous 61 parts/77 cases retained. 25 selected parts verified, five independent native RGBA cases match exactly; QA channel rejected by production registry. Reusable strict compatibility audit and regression tests. No art merge/import/approval or deployment. Full source suite passes, browser NOT RUN. Next Gate H storage/backup and resilience. See docs/58.

## Photo-preparation quality diagnostics (2026-12-19)
- 16 known-mask garment-shaped synthetic scenes, seven exact masks and five conservative refusals after detached-clutter guard; four incorrect challenge masks explicitly retained as limitations, not solved. Compare against original before accepting. Existing 84 illustration candidate counts unchanged (not accuracy). Full npm suite passed, native browser unavailable. See docs/57; next art import readiness.

## Guided garment capture (2026-12-19)
- Optional category-first outlines, explicit local rear-camera request, full-aspect clean JPEG review, native picker fallback and explicit acceptance. Stop streams on cancel, capture, background and stale permission results. No changes to schema, artwork, ownership or release.
- Full source suite passes, synthetic camera lifecycle and UI-action regressions; native current browser NOT RUN (missing executable / download rejected); actual iPhone and owner capture quality deferred. See docs/56. Next: representative photo-quality diagnostics.

## Initially unavailable variant replacement guard (2026-12-19)
- Initial unavailable/mismatched offers for unfilled needs retain the original retailer constraint, with explicit same-store replacement review; preserve previous request and selected offer. Added action regression.

## Contextual consolidated shopping (2026-12-19)
- Shop order draft with manual offers and retailer terms, exact size/availability status, cost breakdown, strict retailer limits, lock/edit/remove/reconsider, same-store substitution and conditional plans. Session-only USD, no owned records, no checkout/provider.
- Source regression passes (including production VM actions and legacy art/history); catalog/Shop real-browser scripts extended, current browser NOT RUN (missing executable). Actual device and owner acceptance deferred; no deployment. See docs/55.

## Consolidated order planner core (2026-12-19)
- Pure bounded planner enforces distinct wardrobe needs, store count, manual variant/size evidence, locks, same-store replacement and exact per-order costs; conditional totals separated. Synthetic planner tests passed. Next: contextual Shop UI. See docs/54.

## Assisted metadata reference matching (2026-12-19)
- Optional explainable top-three matching from confirmed typed metadata, conservative conflicts/abstention, exact-recorded-model gate and manual browse/skip. No photo recognition or automatic art assignment; no schema or release change.
- Full npm test passed; extended catalog actual-browser script NOT RUN (Chromium missing). See docs/53; next local order planner.

## Consolidated shopping and next application handoff (2026-12-19; documentation only)
- Owner approved default shopping plans from at most two retailers, strict single-store mode, complete order-cost budgeting (shipping, discounts and thresholds), and size-aware same-store alternatives. Preserve zero-to-three justified targets, honest variant evidence and local-first privacy; no new shopper runtime features or retailer integrations.
- Added docs/52 and Gate F production tasks, clarified application continuation after photo color assistance, and linked the fresh-chat handoff from README/AGENTS. Physical iPhone, real wardrobe utility and current-build browser evidence remain pending; no code/art change, deployment or new test claims.

## Local photo color assistance (2026-12-19)
- Optional local fabric patch sampling with crosshair and accessible sliders; up to four visible tones from reviewed cutouts, measured swatch and up to three close approximate palette choices. Refuse transparent patches or distant families and keep manual palette. User confirmation only; same primary color schema and preserved source/derivative bytes.
- Known-pixel and action regressions, studio-art diagnostic examples and new native intake scenario. Full source tests pass; current actual browser/iPhone verification pending. No colorway/model identification, cloud, deployment or artwork modifications. See docs/51.

## Reviewable plain-background cutouts (2026-12-19)
- Added optional local edge-color segmentation, conservative rejection, checkerboard cutout preview, automatic foreground centering, and one-tap background restoration. Original photo and explicit garment mapping remain separate, with versioned derivative and backup protection.
- Controlled studio-board test found near-white shirt deletion in first attempt; stability guard now declines that case. 46/84 fixed-cell illustrations yield candidates (not an accuracy rate); clipped trousers rejected, a fully framed trouser cell yields a candidate. Real photographs and iPhone QA still required.
- Record owner-requested garment-specific camera outline capture guides as deferred follow-up. No cloud, runtime model, deployment or art branch changes. See docs/50.

## Reversible photo preparation (2026-12-19)
- Optional crop edge controls, quarter rotation, side-by-side previews, reset/cancel and bounded 512 × 640 local PNG derivative. Original bytes, current explicit equivalent, historical snapshots and backups preserved separately.
- Added synthetic pixel/backup and form regressions plus extended native browser intake QA (not run for this revision). No automatic background removal/recognition, no release deployment, no art branch changes. See docs/49.

## Visual intake palette and photo-preparation requirements (2026-12-19)
- Replaced text-only expanded color list with shared visual swatches, labels and clear selected state. Current extended color preview persists in intake; existing canonical palette/mapping unchanged. Source and workflow tests passed; new actual browser/device check pending.
- Documented reversible photo crop/normalization, optional local foreground isolation proof, sampled colors, metadata-first assisted matching and separate model/colorway scope. No new photos edited, runtime ML service, art changes or deployment. See docs/48.

## Owner-private release version 3 deployed (2026-12-19)
- Owner confirmed empty real closet. Reconfirmed owner-only access, published preverified saved Site version 3 at unchanged origin; native deployment succeeded. No source or data migration/reset change. Previous version 2 retained; actual iPhone runtime and owner art/utility acceptance pending (docs/47).

## Full desktop browser gate passes; private candidate staged (2026-12-19)
- Owner Mac Chromium run passed focused PWA and all 10 current named scenarios from source `665496c`; all 11 PWA checkpoints including exact corruption repair, transport, staged update and data preservation passed.
- Verified same-source seven-file production artifact and confirmed existing Site owner-only, saved unpublished version 3; prior live version 2 retained. No application code, deployed release or artwork branch changes. Owner backup/empty-closet confirmation and actual iPhone trial next. See docs/47.

## Third browser run and offline repair serialization (2026-12-18)
- Owner PWA rerun confirmed actual worker-served offline navigation, non-overlapping Save/Wear, persisted history and disconnected/reconnected origin probe. Subsequent corrupt-icon recovery/readiness timed out.
- Reproduced and fixed a readiness/repair race in client-source regression, added exact worker repair diagnostics/expected-build guard, coalesced lifecycle checks, bounded reconnect and failure evidence. Full automated suite passed; affected and full browser rerun pending. No deployment or art changes. See docs/46.

## Second browser run and feedback correction (2026-12-18)
- Owner Mac focused catalog PASS; nine of ten scenarios have observed passes across two runs. PWA installed and reopened with synthetic closet, then failed a normal Wear click because persistent Save feedback blocked the action.
- Moved app feedback into a reserved row, kept Undo, added actual pointer/geometry regression and loopback transport-outage proof. Full automated tests passed; new current browser run pending. No art or deployment changes. See docs/45.

## First desktop browser evidence and QA fixes (2026-12-18)
- Owner Mac Chromium run: 8/10 complete scenarios passed. Catalog hidden-modal selector and PWA runner undefined build argument corrected; targeted reruns pending.
- Added active-form and explicit-build argument regressions, optional focused run, PWA step diagnostics; full automated tests pass. No production app/asset or release changes. See docs/44.

## Browser release-validation runner (2026-12-18; QA tooling only)
- Added a reproducible local-only browser runner for ten scenarios with disposable contexts, exact QA route allowlist, staged digest-checked QA update, offline history/repair checks and JSON evidence.
- Full source suite and runner infrastructure checks passed; actual Chromium/WebKit runs blocked by missing executables (0/10 executed). No production app, artwork, data or deployment changes. See docs/43.

## Consolidated application regression (2026-12-18; source only)
- Harden exact shell cache reads and repair, malformed historical identity/revisions, context-safe Undo, historical-photo fallback, opaque artwork origins and modal background actions.
- Full npm regression and new cross-feature UI-action VM test pass; four existing QA-only native compositions from simulated cold bytes pass. Current real browser/iPhone and approved-pack acceptance remain pending; no deployment. See docs/42.

## Offline artwork manager (2026-12-18; source only)
- Scoped explicit verified pack downloads, per-file progress, partial resume/repair, retained version limit, explicit removal and cache-first renderer. Separate from app shell and owner photo storage.
- Synthetic simulated cache/transport tests and cold native QA bytes verified for 25 PNGs / four cases. Actual browser/iPhone and visual acceptance pending, no deployment or approved pack activation. See docs/40; art handoff docs/41.

## Catalog shopping intelligence (2026-12-18; source only)
- 76 reference-based shopping specifications, deterministic actual-wardrobe gap/expansion/optional evidence, grouped opportunities, similar and unavailable/archived garment restraint. Legacy fallback retained.
- Image-first alternatives with actual complements and explicit tuck label; describe a found piece to screen redundancy or checked hypothetical utility. No retailer scans, purchase, ownership or renderer claims.
- Synthetic engine and production view tests; actual browser/iPhone and owner store trial pending. See docs/39. No deployment.

## App style recipe engine (2026-12-18; source only)
- Typed deterministic owner-inspired styling, ranked complete combinations, exact locks/tuck/extra-slot preservation, honest manual abstention and versioned saved/worn assessment. Legacy untyped path retained, art independent.
- Ten synthetic inspiration cases, rejection/lock/backup/renderer-fallback tests pass. Shop checks for existing owned style options and explicit hypothetical compatibility. Existing six shopping templates not expanded. Actual browser/iPhone and owner taste not tested; no deployment. See docs/38.

## App art-pack adapter (2026-12-18; source only)
- Pinned art-pack-0.3.0 metadata, exact owned mapping/version/tuck resolver, approved-only static importer, lazy verified native PNG composition, schema-3 links and historical backup preservation. Legacy eight states retained. No expanded pack activated.
- Four selected art cases match independent native renderer RGBA exactly; 24 parts checked. All metadata and Node regressions tested. No new browser/device evidence, offline expanded art or owner acceptance; no publication. See docs/37.

## App outfit construction and schema 3 (2026-12-18; source only)
- 13 independent look slots, optional full tuck/untucked, belt contact checks, two-layer composition state, manual accessories, locks and undo, expanded original-photo Layout, immutable look and worn construction snapshots. No additional pose-native art.
- Schema-1/2 migration and schema-3 backup, legacy eight art cases retained. New Node regressions passed; actual Chromium migration/UI and iPhone remain pending; not published. See docs/36.

## App catalog and schema 2 (2026-12-18; source only)
- Integrated 84 reference-only cells, separate legacy six-equivalent adapter, optional construction and shoe identity fields, reference picker, search, migration and schema-2 backups. No new supported mannequin art or recommendations.
- Full npm test passed; eight legacy images max channel difference 2. Actual Chromium/UI migration test blocked by missing executable; not published. See docs/35.

## Owner-directed asset production sequence (2026-12-18)
- Generate all four reference sheets first (48 clothing designs and 16 named shoes), then prepare/register, map and verify base assets. Removed standalone Jordan proof and recoloring prerequisites; colorway editing follows working base alignment and mapping. Updated AGENTS, decision ledger and sheet briefs. Documentation only; no fabricated generation or implementation claim.

## V1.1 footwear requirement refinement (2026-12-18)
- Sheet 04 now prioritizes 16 identifiable real shoe models for private reference, with per-model regional colorway masks and verified preset vs custom distinction. Remaining three sheets retain 48 generic clothing designs; eight accessories deferred. No new art or colorway editor shipped. See docs/31.

## V1.1 mannequin restoration (2026-12-18)
- Restored explicit photo-to-archetype mapping for all six prior candidate templates. Reuse native contact geometry in build-prepared independently selectable layers; lazy runtime Canvas 2D composition, static fallback and historical illustration view.
- Eight layer tuples reproduce original renderer to within two RGB levels; 22 integrated mannequin UI checks plus 70 prior intake/Looks checks passed. Device, owner contact approval, new asset families and recoloring still open.
- Documented 64 additional designs as four separate asset-sheet briefs, not generated or render-ready artwork. See docs/30 and docs/asset-sheets.

## V1 private PWA release (2026-12-18)
- Generated seven-file installable release with manifest, icons, integrity-checked offline shell, scoped service worker and visible readiness/update status. Kept owner data local and QA isolated.
- Node regressions passed; Chromium QA cold-launched with preview server stopped, saved and logged an outfit offline, and both records survived a fresh tab. Production publication succeeded owner-only; authentication gate verified, authenticated production runtime and actual iPhone still unverified. See docs/29.

## V1 Looks and resilience (2026-12-18)
- Safe historical look reuse, immutable snapshots, original-photo attribution and dated saved/worn details, keyboard file controls.
- Bounded compatible backup adapter, fresh revision export, exact size budget, sequential photo validation, explicit cancel/restore and concurrent-write safety.
- 35 new Looks/backup UI checks and 82 existing UI/storage browser checks passed in Chromium; Node regressions passed. Actual native iPhone picker/Files, offline cold launch, quota and owner utility still open. See docs/28.

## V1 owned shopping (2026-12-18)
- Real category-first hypothetical targets with wardrobe evidence, conservative duplicate/metadata restraint, explicit optional additions, owned photo comparisons and manual/copy search phrases. Sample remains separate; no retailer network or new art.
- 18 synthetic shopping browser checks passed at 390px, including corrected comparison grid; Node regressions passed. Actual in-store value, owner wardrobe, phone, and resilience remain unverified. See docs/27.

## V1 owned styling (2026-12-18)
- Integrated deterministic owned-only matcher with multi-slot anchors, supported choices, reasons and no-match. Manual slot swaps and snapshot confidence kept separate; no new art.
- 18 synthetic browser matcher checks plus 35 intake checks rerun and passed. Actual styling quality and iPhone usability remain unverified. See docs/26.

## V1 closet intake (2026-12-18)
- Photo-first batch intake, pending and recoverable errors, editing, availability, archive/restore and filtered collections.
- Stable garment IDs and content identity preserve historical snapshots; invalid active selections cleared after edits.
- 35 synthetic UI checks passed in live Chromium at 390px. Actual iPhone and real wardrobe acceptance open. See docs/25.

## V1 application foundation (2026-12-18)
- Added independent `app/` shell from approved design, canonical local owned records with revision-protected storage, sample isolation, basic photo/manual styling/history, backup controls.
- Existing regression tests and new Node tests passed; Linux Chrome synthetic IndexedDB QA passed. Real iPhone and full photo UI workflow unverified.
- Owned automatic styling and shopping still abstain; no added artwork, backend or public deployment. See docs/24.

## V1 design approval and repository bootstrap (2026-12-18)
- Owner approved Design 03 for V1 MVP; freeze the visual design/IA pending actual usability defects.
- Imported actual v0.10.1 pilot, previous technical source and verified assets, approved design, selected prior mockups, docs/specs and tests into private GitHub repository. Original full archive retained separately.
- No production integration or new artwork in this checkpoint; iPhone, real data and matching quality remain unverified. See docs/21 and 22.

## v0.9 (2026-12-17) — Owner-rejected contacts, correction candidate
- Owner rejected v0.8 cap size/fit, collar gaps, cuff geometry. Preserve rejection as actual review, not a visual pass.
- New worn reference with fitted cap, wrapped collar and button cuffs; manually clip actual visible fabric into independent runtime buffers rather than regenerate enlarged cutouts.
- Bounded cap shadow, +4 px seating; active tee sleeve occlusion and two local underarm wedges; immutable base preserved.
- 48 deterministic states, prior 12 exactly preserved, shoe swap locality unchanged. Corrected light/dark candidates and before/after contact crops; browser and owner approval pending.
- No catalog expansion until corrected contact quality accepted. See docs/15.

## v0.8 (2026-12-17) — Layering and headwear
- Added open olive canvas overshirt and washed black cap, four new generation calls, exact prompts and raw sources preserved.
- Jacket extraction required uniform 0.60 scale and registered translation; local active under-arm occlusion fixes 493 pixels. Rejected right-panel translation due to tee exposure. Cap uses identity crop.
- Eight related complete candidates reviewed visually on both backdrops, 48 independent toggle states deterministic. Prior 12 states exactly match v0.7 and shoe swap locality unchanged.
- Standalone HTML adds two controls, head/collar/cuff contact views. Browser/iPhone not tested; owner approval pending, Gate A open.
- Next: actual target-device review, third meaningfully different benchmark, then local-first app vertical slice. See docs/14.

## v0.7 (2026-12-17) — Swappable complete outfit proof
- Reused original approved master and tee, generated three independent garment assets (washed charcoal relaxed-straight denim, cream retro runner pair, espresso loafer pair) with two generation calls each.
- Preserved raw dressed references and cutouts; recorded native bounds, crop windows and per-foot registration offsets. Fixed exposed toes and detected stray alpha beyond shoe region; no body erasure for footwear.
- Two full outfit candidates visually inspected, shared render core verified with 12 deterministic states and exact reset. Shoe swap changes only 26,825 pixels in y1426–1573.
- Standalone offline viewer includes active garment toggles, shoe choice, contact zoom and background. Browser binary unavailable; device/browser and owner approval remain pending. Gate A open.
- Next test: one open outer layer then one accessory, before any broad asset catalog. See docs/13.

## v0.6 (2026-12-17) — Consolidated checkpoint
- Recovered original v0.2 release; preserved all product/shopping/style requirements and old procedural pilot. Updated conflicting master geometry and image generation instructions across files.
- Recorded owner's explicit acceptance of v0.5 sleeve appearance and uncertainty around generalizing to other assets. D34–D42, R24–R26.
- Embedded exact approved master/tee and current native-space manifest; included reproducible visual proof and actual QA evidence. Retained failed generation evidence and exact revised prompts.
- Defined per-contact layer components, sparse compatibility/test policy, reusable variant strategy, local-only runtime and graceful fallback, time-bounded production experiment.
- Documented next swappable tee/denim/sneaker proof, outer/accessory contact and target iPhone/three-look gates. No new garments or production app built in checkpoint. No external Git push.
 
## v0.5 — Sleeve depth
- Rear cuff fabric placed behind original arm, front above. Manually authored cuff paths; source PNGs unchanged. 1,608 light / 1,607 dark changed pixels confined to cuffs.
- Owner approved corrected visual: “yes this works”. Explicit scope: single tee only.

## v0.4 — Worn-first approach
- AI-generated tee on master then visible garment cutout; corrected rear neck error. Native geometry matched cutout. Shoulder base visibility mask added.
- Continuous rear sleeve opening over arms rejected by owner. Raw asset still useful with depth split.

## v0.3 — Master foundation
- Approved personalized smooth-faced brown-skinned Pose A master and actual geometry 992×1585; first isolated tee required calibration and showed back collar. Rejected isolated-product technique; retained master.

## v0.2 — Shopping & SVG pilot
- Category 0–3 shopping targets; visual substitution/in-store missions; Pinterest inspiration, footwear-first, accessories, elevated everyday/comfort filtering and honesty.
- Legacy procedural SVG prototype with mode/state controls, sample recipes, image import; not production, incompatible native artwork geometry.
 
## v0.1 — Initial project
Original product charter, visual direction, style intelligence, local architecture, build plan and research register.

## v0.10 — local-first Personal Studio pilot (2026-12-17)
- Integrated existing v0.9 candidate art, without changing native renderer/master. Added actual closet, explicit sample separation, honest matcher with anchors, category target examples, Layout/Mannequin, saved/worn snapshots and JSON backup.
- 8/8 complete mapped states exact previous reference pixels; deterministic rule tests and backup round-trip checks passed in Node. Browser/IndexedDB/iPhone and owner styling/visual acceptance unverified.
- No new artwork, runtime AI, automatic cutout, retailer integration or production release. See docs/16; v0.9 contact status and Gate A remain open.

## v0.10.1 — mobile preview candidate
- Eight pre-rendered, optimized JPEG states, static startup fallback, clear image errors, storage timeout; no runtime Canvas dependency for display. Previous native renderer and all data/ownership rules retained.
- Device root cause unconfirmed; no actual browser/iPhone test. Added separate UI/UX session brief.
