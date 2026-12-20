# The Wardrobe

A free, private, local-first personal stylist and closet organizer. Help the owner decide what to wear from their actual wardrobe, remember useful combinations, and shop confidently for gaps — not run a marketplace or subscription SaaS.

**Status: V1 MVP visual design approved; application foundation, closet intake, owned styling and conservative wardrobe-based shopping implemented. Looks, backup and storage safeguards are integrated. Owner-only offline-first web app release deployed; browser offline cold launch and persistence passed. V1.1 restores six explicit visual equivalents and native layer recomposition, with actual iPhone and owner validation pending.** This repository consolidates the original engineering pilot and design history so the next build starts from real evidence rather than a new visual concept.

**Current source milestone:** 84-reference catalog, schema-3 outfit construction, independent layers/accessories and tuck state, version-pinned art adapter first typed style recipe engine, and catalog-based shopping gap intelligence integrated. [Shop checkpoint](docs/39-shopping-gap-engine.md): 76 reference-based target specifications, duplicate restraint, distinct complement evidence and in-store found-piece check, synthetic tests only. [Style engine checkpoint](docs/38-style-recipe-engine.md): ten synthetic inspiration cases pass; actual owner taste and iPhone unverified. Four independent native art compositions reproduced exactly; default build includes no new owner-approved packs. Node/build regressions pass. [Offline artwork checkpoint](docs/40-offline-artwork-management.md): opt-in verified download/repair and version retention source implemented; synthetic browser checks passed; real expanded pack rendering and iPhone acceptance pending; no expanded pack enabled. [Art import checkpoint](docs/37-art-pack-import.md). [v0.5 art handoff audit](docs/58-art-v05-handoff-readiness.md): metadata and five exact native compositions independently verified; QA-only, not imported or owner approved. [Catalog checkpoint](docs/35-catalog-and-schema-v2.md) · [Outfit construction checkpoint](docs/36-outfit-construction-schema-v3.md).

**Latest Phase 2 photo intake audit:** [docs/71](docs/71-photo-intake-format-and-decode-audit.md): actual still-image container and dimensions checked before required decode; 25 valid cases, 20 early refusals, 1,500 bounded mutations, EXIF byte preservation, failed replacement/backup checks and full source suite passed. HEIC/animation need compatible still copy; native browser/iPhone NOT RUN, no release change.

**Latest Phase 8 release-boundary audit:** [docs/70](docs/70-release-compatibility-and-rollback-boundary.md): reproduced exact deployed v3, protected prepared photo views against older readers via a sticky local record marker and explicit JSON wrapper; same schema/DB, exact plain-backup compatibility fixture, full source and two-release worker simulation pass. Current native browser NOT RUN. Do not downgrade after protected writes; no publication.

**Latest Gate E/F style evidence audit:** [docs/69](docs/69-style-and-shop-evidence-audit.md): explicit refined sneaker height, complete selected accent review, unknown metadata disclosure and duplicate complement corrections; 240 synthetic drafts, 2,683 combinations, 750 Shop queries and versioned rule provenance. Full source suite pass; current native browser 0/10 NOT RUN and real wardrobe usefulness pending.

**Latest Gate F order audit:** [docs/68](docs/68-consolidated-order-independent-audit.md): corrected provably unmet order minimum and possible duplicate product with missing optional URL; independent 3,000 cost / 4,260 sampled partial completion / 601 draft checks pass, full source suite pass. Current native browser 0/10 NOT RUN; real shopping usefulness and iPhone acceptance pending. No live retailer data or release.

**Latest offline artwork recovery:** [docs/67](docs/67-offline-artwork-interruption-and-version-recovery.md): corrected stream-cancellation/resource failure, real v0.6 + v0.5 QA files recovered after interrupted download, corruption, eviction and quota fault; 18/18 exact native offline compositions, historical version isolation, full source pass. Cache/transport simulated, native browser NOT RUN; no expanded approved art or release.

**Latest matching correction:** [docs/66](docs/66-reference-equivalence-conflict-guard.md): explicitly contradictory recorded cuts/construction cannot confirm or render expanded mannequin equivalents; manual reference selection, original photos and old links/history preserved. Full source and 17/17 current QA art cases pass; browser/device and owner acceptance pending.

**Latest Gate D handoff:** [docs/65](docs/65-art-v06-handoff-readiness.md): corrected v0.6 exact tuck/diagnostic schema compatibility, 17/17 newly reviewed native RGBA and synthetic owned reference-resolution cases pass, QA only. Full source suite pass, current browser NOT RUN. No imported/owner-approved expanded art or deployment.

**Latest QA:** [Consolidated app regression](docs/42-consolidated-app-regression.md) — actual application action-path test plus verified shell recovery, history and Undo fixes. Full automated suite passed; current desktop synthetic browser gate subsequently passed (docs/47); phone and expanded artwork acceptance remain pending. Private version 3 deployed (docs/47).

**Browser validation:** [Consolidated browser runner](docs/43-browser-release-validation.md). One local command tests ten isolated QA scenarios, including offline restart/update with synthetic data. Runner infrastructure and owner Mac Chromium full suite passed (docs/47); local executor browser still unavailable. Version 3 deployed privately after the full browser gate (docs/47).

**First desktop browser result:** [Owner Mac run and corrections](docs/44-first-browser-run-and-harness-corrections.md) — eight of ten full scenarios passed. Catalog rerun subsequently passed. [Feedback layout and offline transport correction](docs/45-feedback-layout-and-pwa-transport.md): nine of ten scenarios have observed passes across two owner runs; PWA reached controlled restart but uncovered a real Save-toast/Wear overlap. Source corrected and transport test hardened; owner rerun confirmed offline Save/Wear, restart and unreachable origin. [Offline repair race](docs/46-browser-offline-repair-race.md): subsequent icon-repair/readiness checkpoint timed out; serialized repair correction and new regression passed in source tests. The subsequent [full owner Mac browser run](docs/47-browser-gate-pass-and-private-release-candidate.md) passed **10/10** on one source revision, including all 11 PWA checks. Same-source static private Site version 3 deployed successfully December 19 after owner confirmed empty closet; actual authenticated iPhone trial and accepted expanded art gates pending.

**Current release-input review:** [docs/62](docs/62-current-release-input-review.md): reproducible seven-file default package, worker integrity, QA/experimental-code exclusion and empty expanded-art registry verified; current native browser blocked, not published. Private Site v3 remains unchanged.

**Latest resilience checkpoint:** [Storage and backup resilience](docs/59-storage-backup-resilience.md): compatible chunked backup export, capacity breakdown, cancellable validation, and fault-injected max-count/byte-history tests; actual browser/iPhone and near-limit restore memory remain open. [Accessibility source checkpoint](docs/60-accessibility-source-hardening.md): visible semantic focus restoration, modal keyboard policy and narrow controls; native 320px and VoiceOver tests pending.

**Isolated backup feasibility:** [docs/61](docs/61-compact-backup-feasibility.md), QA-only prototype reduces a distinct-photo + repeated-history synthetic backup 90.8 → 29.3 MiB and fresh Linux Node restore RSS 448 → 173 MiB; exact records/photos verified. Current JSON format/cap, UI and live app unchanged; older reader cannot open the binary, native browser/iPhone/rollback acceptance required before adoption.

**Suggested crop (source only):** [docs/64](docs/64-optional-suggested-framing.md) implements optional full-original crop proposal with generous margins, all four rotations, undo, manual adjustment, refusal and explicit acceptance. 20 expected synthetic suggestions and 8 refusals pass; exact-background invisible sleeves counterexample demonstrates why review is required. No device/real garment accuracy or release claim.

**Cutout review refinement (source only):** [docs/63](docs/63-cutout-review-and-ambiguity.md) adds conservative shadow/fabric ambiguity refusal, exact removed-pixel inspection and unchanged accepted-derivative preservation. Original 16 generated scenes: 7 exact, 7 declined, 2 wrong review-only. Four extra footwear board cells decline; native and real-photo quality unverified, not deployed.

**Latest intake refinement (source only):** [Visual palette and photo-preparation plan](docs/48-photo-preparation-and-visual-palette.md). Both quick and expanded color choices now use visible swatches and selected-color preview. [Optional reversible photo framing](docs/49-reversible-photo-preparation.md) now implemented in source. [Optional plain-background cutout](docs/50-plain-background-cutout-and-capture-guides.md) now implemented in source with conservative refusal; [Local photo color assistance](docs/51-local-photo-color-assistance.md) adds optional patch sampling and cutout tones with explicit palette confirmation. [Optional guided garment capture](docs/56-guided-garment-capture.md) provides category-specific overlays and local camera review, retaining direct native picking; physical device validation pending. [Known-mask photo diagnostics](docs/57-representative-photo-quality-diagnostics.md) improve detached-clutter refusal and document difficult accepted masks; not real-photo accuracy. [Assisted reference matching](docs/53-assisted-reference-matching.md) now offers up to three metadata-based alternatives with reasons and explicit selection; broader segmentation and visual similarity remain unproven; no exact shoe colorway or new approved art in this release. Full source tests pass, actual current-build browser verification pending. Existing private Site version 3 unchanged.

**Latest shopping extension (source only):** consolidated orders by default (at most two retailers), single-store mode, size-aware same-retailer replacements and whole-order budget including shipping/discount thresholds. [Application handoff and shopping acceptance plan](docs/52-shopping-consolidation-and-development-handoff.md). [Pure planner](docs/54-order-planner-core.md) and [contextual Shop order planning](docs/55-contextual-order-planning.md) implemented with manual, session-local USD offers, explicit constraints and whole-order costs. No retailer integration, live stock, persisted lists or deployment. Full source suite passed; current native Chromium NOT RUN (missing executable).

## Start here
- **[Next application development handoff](docs/52-shopping-consolidation-and-development-handoff.md)** — current checkpoint, execution order, owner decisions and fresh-chat prompt.
- **[Master production checklist](docs/34-master-production-checklist.md)** — application and art scope, release gates, next work, and status against actual evidence. [Parallel mannequin integration handoff](docs/33-mannequin-integration-handoff.md).
- [Run the V1 application](app/README.md) — actual local-first app source, not the design-only mockup. [Foundation checkpoint and QA](docs/24-v1-foundation.md). [Closet intake QA](docs/25-v1-closet-intake.md). [Owned styling QA](docs/26-v1-owned-styling.md). [Owned shopping QA](docs/27-v1-owned-shopping.md). [Looks and backup QA](docs/28-v1-history-and-resilience.md). [Private PWA release and phone trial](docs/29-v1-private-pwa-release.md). [V1.1 mannequin restoration](docs/30-v11-mannequin-restoration.md). [84-cell reference collection](docs/asset-sheets/00-shared-art-direction.md). [Open The Wardrobe (owner only)](https://the-wardrobe-v1.leantrout6.chatgpt.site).
1. [V1 implementation plan](docs/22-v1-implementation-plan.md) — current scope, sequence, and acceptance criteria.
2. [Approved Design 03 handoff](docs/21-design-handoff-03.md) — information architecture, visual system, interaction rules, states, and tested versus untested behavior.
3. [Design 03 interactive preview (offline HTML)](design/approved-v1/Wardrobe-Design-03.html) — session-only design prototype, not a real closet. [Owner-only hosted preview](https://wardrobe-design-03.leantrout6.chatgpt.site).
4. [Engineering pilot v0.10.1](prototype/closet-v0101/Wardrobe-Personal-Studio-v0.10.1.html) — existing matcher, storage, UI and static mannequin candidate. Mobile behavior and long-term storage unverified. [Mobile checkpoint](docs/17-mobile-preview-v0101.md).
5. [AGENTS.md](AGENTS.md) — development instructions; read before changing code. [Change ledger](CHANGELOG.md).

## Repository navigation

| Path | Purpose |
|---|---|
| `app/` | New V1 foundation source, private local storage, build and tests. |
| `docs/` | Original product, technical and research documents; approved design, V1 plan and validation evidence. |
| `design/approved-v1/` | Approved design implementation reference: editable HTML template, model/view JS, bundled fonts, build script and tests. |
| `design/concept-02/`, `design/concept-01/` | Prior visual explorations; historical, not authority over Design 03. |
| `prototype/closet-v0101/` | Latest engineering pilot source, exact pre-rendered eight examples, thumbnail assets, tests and build script. |
| `prototype/outfit-v09/` | Native renderer, precise manifest, existing candidate art and tests. Previous versions preserved for reference/regression. |
| `spec/` | Existing geometry, asset manifests, seed recipes and proposed schemas. |
| `README-v0.10.1.md` | Original engineering checkpoint README (historical status; some generated historical files remain in the original archive). |

## Run the existing references
Install Node.js 22+ and Python 3 with Pillow. From the repository root:

```sh
npm install
python3 -m pip install -r requirements.txt
npm run build:refs
npm test
```

Open the Design 03 or engineering pilot HTML in a regular browser (or use an owner-local static server). Do not put actual wardrobe photos into the ephemeral design prototype. The HTML file preview on iPhone may not execute JavaScript. The hosted design preview is a review artifact only.

## Product boundaries
- Four primary destinations: Style, Closet, Shop, Looks. Backup/settings are secondary.
- Original user garment photos first; one outfit, alternate Layout / illustrated Mannequin / actual Worn views.
- Owned and available items only for owned recommendations, with a clear manual/abstain path. Shopping is 0–3 justified hypothetical targets, not real-time listings, prices or stock.
- No paid API, login system, backend wardrobe storage, live retailer scraping, or automatic AI fashion/fit prediction for V1.
- Keep local records, personal photos, inspiration files, measurements and backups outside source control and public deployment. Generated personalized art is included only in this private repository; do not change repository visibility or deploy these assets publicly without owner approval.

## Archival policy
The original v0.10.1 ZIP stays intact in the owner's Library. This repo includes the useful source, documentation, raw generated renderer inputs, current runnable bundles, design assets and test evidence. Private Pinterest references, redundant large generated historical viewers and most historical QA raster outputs stay in the archive. Their original docs may reference those files. They are not release content.

V1 is not complete. Do not infer actual personal styling quality, durable data, or Safari compatibility from the approved design or passing mechanical tests.
