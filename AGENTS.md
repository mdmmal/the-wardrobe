# Latest owner sequencing decision (December 18, 2026)

Read docs/30, docs/31 and docs/asset-sheets/00-shared-art-direction.md first for the next asset milestone. Owner approved generating all four separate consistent reference sheets (48 clothing archetypes + 16 real named footwear models) without a standalone Jordan generation/recoloring proof. Use actual model references, existing master and approved art style; do not substitute anonymous sneakers. Prepare, align, map and test the base assets before implementing separate colorway masks/editor. Do not interpret older proof-first language below as a requirement to pause reference-sheet generation or complete colorway proof before asset production. Individual renderer compatibility, honest mapping, immutable history, and actual iPhone release checks remain required before claiming supported production assets. No new backend, no public sharing, no runtime paid generation. See docs/31 for precise order and distinction between reference designs and accepted production art.

# Current V1 authority (December 18, 2026)

The owner approved Design 03 as the V1 MVP visual direction. Read README.md, docs/21-design-handoff-03.md, docs/22-v1-implementation-plan.md, and the latest engineering checkpoint docs/16 and 17 before implementation. The visual layout and navigation now take precedence over provisional pilot UI. This does **not** approve v0.9 garment contacts, styling accuracy, renderer coverage, iPhone compatibility, or storage durability.

Implement the V1 integration as an independent app/ vertical slice, using the existing pilot core/renderer/storage evidence and the approved design as references. Do not edit historical prototypes to disguise an unimplemented feature. Work in small testable changes; update the decision ledger and QA log with actual observed evidence. Never track personal photos, private references, wardrobe data, backup exports, secrets or screenshots with private records. Keep repository private and do not publish personalized artwork publicly. Older operating instructions below remain applicable wherever consistent with the current plan.

# Implementation operating instructions

Read README and all docs before editing. The owner wants a personal utility, not SaaS. Keep changes small and demonstrable. Treat the decision ledger as the baseline; mark proposed choices and record deviations. Do not implement speculative infrastructure.

- Begin with the visual vertical slice in `docs/06-build-plan-and-qa.md`. Produce a runnable test on HTTPS/localhost and actual target-device evidence before expanding the asset catalog.
- No paid APIs, account system, analytics, cloud wardrobe or automated marketplace scraping. Optional live search is a gated experiment only with explicit owner approval, verified zero-cost terms, limits and secure server-side credential handling if needed. External AI is a manual optional handoff, not a runtime dependency. Never place secrets in client code.
- One outfit object is canonical. Flat lay, mannequin and worn history are projections, not separate inventories. Never alter a historical worn snapshot when editing a look.
- Preserve honest provenance: owned, hypothetical, illustrated equivalent, photo, or missing. Do not label approximate images as fit predictions. Never invent measurements or garments.
- Implement a deterministic, testable, explainable matching engine. Hard constraints and preferences are different. Report no valid outfits rather than hallucinating. Do not manufacture numerical confidence or fashion scores.
- Use local IndexedDB for private records and image blobs; implement backup/restore and migration checks. Never include private references, photos, exports, or measurements in deployed files. Do not add third-party network services silently.
- Standardize renderer geometry, masks and attachment landmarks before generating assets at scale. A reference concept image is not a production garment asset. Preserve original garment photos separately from derived cutouts.
- Test reduced motion, accessibility, mobile layout, offline restart, storage failures, and photo fallbacks. Log device, browser and observed results; distinguish automated and manual tests.
- Use `spec/` only as seed fixtures and contract proposals. Replace or extend through documented changes and actual tests.

Definition of done for each milestone: runnable demonstration, relevant passing tests, limitations and unresolved blockers documented, and owner-facing review. Do not claim implementation has been completed when only documentation exists.

## v0.2 additions
Read docs/08 and docs/09; these supersede earlier conflicting proposals. Category-first Shop returns up to three useful targets, fewer or none when justified. Make in-store guidance image-first, with visual substitutions and outfit recomputation. Treat footwear/accessories as first-class, support shoe anchor and Elevated Everyday. Never force a recommendation. Prototype is temporary artwork, not final or production code; use the included alignment guide and validate owner-generated assets before expanding.

## v0.6 current authority
Read docs/10, docs/11, docs/12 and spec/renderer-assets-v06.json before any visual work. v0.5 sleeve correction approved by owner for one single tee only. Master pose pilot-front-a-v3 and 992×1585 native canvas immutable. Old procedural prototype has legacy geometry; do not silently import new artwork there. Worn-first generation, transparent visible-fabric extraction, contact-specific rear/body/front depth and explicit mask ownership. Never repaint body or assume a generic global stack solves all combos. Keep raw source hashes and exact per-asset path/mask rules; no body photographs in archive/deployment. Any new asset needs independent approval and tested contacts. Next assignment is a full swappable tee/denim/sneaker proof, then outer/accessory. Use Layout fallback if art unsupported. No over-broad catalog, paid API or automated AI service. Record generation attempts, prep effort, actual QA evidence and any failed/unsupported variant. Do not claim Gate A complete until complete looks and target iPhone tested. User requests refer to already stored project; version documentation and do not overwrite original archival evidence.

## v0.7 current checkpoint
Read docs/13 and spec/renderer-assets-v07.json before generating additional art. The visual proof now contains two example complete outfits; no user approval or target-browser verification yet. New artwork has reviewed native region crop and per-foot offsets; avoid extending one garment's mask to another. Retain exact original master/tee. Only reviewed combo candidates; unreviewed states diagnostic. Next: actual device/browser test and owner review, open outer layer contact, then one accessory. Do not broaden catalog or claim runtime AI/fit prediction.

## v0.8 current checkpoint
Read docs/14 and spec/renderer-assets-v08.json. Preserve exact master and existing tee/denim/shoes; open olive overshirt and cap are independent candidates, not owned items or generalized contacts. Active jacket underlayer mask narrow, only while jacket selected. Exact raw source hashes and prompts retained. 48 deterministic native states, eight related complete candidates; actual browser/device and owner visual/utility review pending. Do not expand catalog until target-device review. A third distinct styling benchmark is not another combination of the same base. Prioritize useful local-first wardrobe and shopping app after Gate A. Chain/other accessories not proven.

## v0.9 current checkpoint
Owner explicitly rejected v0.8 cap, collar gaps and cuffs. Do not count prior v0.8 visual inspection as success. Read docs/15 and spec/renderer-assets-v09.json. New candidate uses actual fabric from worn reference with native clip paths, specific cap contact shadow and bounded tee/underarm occlusion; original master and previous outfits unchanged. Require owner approval of each contact region and device review before generating new families. Mechanical tests cannot substitute for visual fit.

## v0.10 checkpoint
Read docs/16-personal-studio-v010.md first. Owner's Continue authorized the next build, not explicit visual approval. The standalone pilot uses unchanged v0.9 renderer and six existing templates, separate sample/owned modes, local IDB, manual photo metadata, deterministic owned-only recommendations and category-first justified target templates. No paid services, scraping, cloud sync or broad asset expansion. Browser/iPhone storage and user workflow are NOT tested. Do not rely on prototype for sole copy of real photos/wardrobe; export regularly. Fix actual observed issues before adding new components. No generic fashion claims from this limited rule set. Preserve manual override and actual photo fallback.

## v0.10.1
Read docs/17 and docs/18. Mobile image issue owner-reported; pre-rendered mapped previews and decoupled storage loading; no verified device result. Preserve previous renderer, avoid extra art and public hosting. UI/UX direction is a separate professional design task, not settled by engineering pilot.
