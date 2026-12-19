# 01 — Product charter & decision ledger

## Problem and intended outcome
The owner has a consistent taste in clothing but struggles to translate inspiration into practical outfits, recognize garment types and fit, coordinate colors, know what is already owned, identify useful missing pieces and locate inexpensive alternatives. The product should reduce decision friction and improve personal judgment rather than produce endless hypothetical looks.

Primary user: one owner, mobile-first, iPhone, with a Mac available for optional asset preparation. The owner has supplied an approximate body profile privately; retain the values in private local data only. These provisional inputs are not sufficient to predict garment size. Actual proportions and size preferences are unmeasured. The location/climate may be used as a manually selected context (e.g. hot Texas day), not a required live weather integration.

## Product principles
- Closet first; purchases should solve a real wardrobe need.
- Style identity first; do not flatten the owner's tastes into generic minimalism or old-money fashion.
- Visual first; an outfit is a composition, not a list of clothes.
- Fit guidance must be grounded in measurements and worn feedback; illustration is not virtual try-on.
- Explain recommendations in actionable plain language; retain uncertainty.
- Core app works offline after installation and remains useful without AI access.
- Zero required recurring costs; free public static hosting is a candidate, not a promise about future platform policies.
- Do not turn a useful personal project into a large development effort. Add only features justified by actual use.

## Requirements and priority
| ID | Requirement | Priority | Acceptance summary |
|---|---|---|---|
| R01 | One canonical outfit with Layout, Mannequin and Worn representations | P0 | Edit a garment once; layout and mannequin refresh together; past photos remain unchanged |
| R02 | Artistic personalized mannequin and reusable garment archetypes | P0 | Three representative looks assemble coherently on one measured/approximate pose |
| R03 | Flat lay using actual cutouts or generic artwork, with photo fallback | P0 | Missing assets never block outfit display |
| R04 | Animated transition between layout and mannequin | P0 visual slice | Works without image-generation calls; reduced motion supported |
| R05 | Closet with photos, metadata and editable visual mapping | P0 | Add/edit/archive items and map to archetypes; original photo retained |
| R06 | Worn outfit archive with optional mirror photos | P0 | Save photo against immutable outfit snapshot, rating and notes |
| R07 | Local persistence, backup and restore | P0 | Full round-trip including blobs; offline restart works |
| R08 | Build from owned pieces, anchor item or occasion; explain matching | P1 | Valid combinations only; deterministic constraints and clear reasons |
| R09 | Style profile, palette and practical learning | P1 | Owner can edit tastes; guidance distinguishes preferences from rules |
| R10 | Wardrobe gaps and pre-purchase checker | P1 | Show actual distinct outfit candidates; do not present hypothetical pieces as owned |
| R11 | Manual inspiration importer and recreation | P1 | Tag reference, identify owned equivalents and missing items |
| R12 | Optional external AI handoff, batch import | P2 | Structured prompt/export and validated import; no direct account integration |
| R13 | Local automated cutouts, photo color suggestions | P2 gated | Device test and license review; manual fallback always available |
| R14 | Shopping search terms and outbound links | P1 | Editable query + budget and measurements; no claim of live price or inventory |
| R15 | Accessibility and phone-first experience | P0 | Tap controls, readable text, motion preference and image labels |

P0 is a functional/release gate; P1 is the useful first personal release after the visual spike; P2 is optional. These labels are the documentation author's proposed implementation ordering, not a user-approved sprint schedule.

## Decision ledger
Status: AGREED = explicitly requested or endorsed in the conversation; PROPOSED = implementation choice for review; DEFERRED = excluded from initial scope; OPEN = evidence or owner decision needed.

| ID | Status | Decision / rationale |
|---|---|---|
| D01 | AGREED | Personal use only; avoid major project and recurring Acloset/API cost. |
| D02 | AGREED | Support real closet visual compositions and detailed illustrated mannequin; use either when appropriate. |
| D03 | AGREED | Approximate the owner's proportions and show a broad range of generic garment pieces/accessories in the owner's style. |
| D04 | AGREED | Use AI-generated/prepared reusable assets upfront where useful; no expectation of real-time generated outfit photography. |
| D05 | AGREED | Encourage actual worn photographs and store as outfits; not mandatory for daily use. |
| D06 | AGREED | Flat-lay presentation important but not a prerequisite to generating a valid outfit. Transition from layout to mannequin is desired. |
| D07 | PROPOSED | Three synchronized representations of a single outfit, with Worn as immutable snapshot rather than live render. |
| D08 | PROPOSED | One front-facing mannequin first, fixed pose, normalized asset coordinates; no independent per-garment scaling that breaks alignment. |
| D09 | PROPOSED | Warm editorial, artistic technical-flat aesthetic; generated concept board is direction only, not final design. |
| D10 | PROPOSED | CSS/SVG/raster layered renderer, shared state, transition via movement and crossfade; photograph cannot be literally draped. |
| D11 | PROPOSED | Manual cropping and iPhone subject lift first; browser segmentation optional after device/license test. |
| D12 | PROPOSED | Vanilla HTML/CSS/JS, JSON rules, IndexedDB, manifest, service worker, HTTPS static hosting. No backend. |
| D13 | PROPOSED | Deterministic recipe and compatibility logic; external ChatGPT manual workflow for complex visual interpretation. |
| D14 | PROPOSED | Five nav destinations Today/Closet/Style/Shop/Learn; Style modes Build/Inspire/anchor piece/Worn through contextual controls, not necessarily five tabs. |
| D15 | SUPERSEDED | Earlier proposal to prioritize 15–20 visual assets before expanding; owner now directs four separate reference sheets (see D23). |
| D16 | PROPOSED | Keep photos, measurements and references off public deployment; user-controlled export/restore. |
| D17 | DEFERRED | Photorealistic virtual try-on, cloth simulation, exact garment drape and body fit prediction. |
| D18 | DEFERRED | Automatic marketplace crawling, comprehensive live bargain monitoring, arbitrary product URL scraping. |
| D19 | DEFERRED | Account login, multiuser, social feed, cloud sync, AI API integration, model training. |
| D20 | OPEN | Actual measurements, wardrobe inventory, personal color/fit preferences, budget and photo intake method. |
| D21 | OPEN | Final artwork quality, acceptable approximation tolerance, local cutout speed and memory on iPhone. |
| D22 | OPEN | Exact hosting/deployment choice, publishable asset rights and chosen library licenses. |
| D23 | AGREED | Generate four coordinated sheets (48 clothing archetypes + 16 specific real footwear models) before base asset preparation, alignment and owned mapping. No standalone Jordan-specific generation/recoloring proof as a prerequisite. |
| D24 | AGREED | Colorway editing is essential but follows base visual alignment and mapping. Test and preserve geometry, material detail, model identity and historical palettes; no false official colorway or fit claims. See docs/31. |

## Success, not vanity metrics
The app is useful if it reliably helps the owner choose clothes they actually wear, reduces repeated shopping uncertainty, and improves their understanding of fit and color. Initial proposed acceptance target: owner would wear at least 8 of 10 top recommendations from real wardrobe tests, subject to occasion; collect reasons for rejections. This is a personal preference benchmark, not scientific validation or promised performance. Record actual time to assemble outfit and first ten shopping decisions; do not optimize number of generated combinations alone.

## v0.2 requirements and decision ledger additions (authoritative)
| ID | Priority | Requirement |
|---|---|---|
| R16 | P1 | Category-first Shop shows 0–3 meaningful clothing, shoe or accessory targets with visual alternatives and actual gap evidence |
| R17 | P1 | Pinterest-to-shopping mission, owned equivalents and coherent substitutions |
| R18 | P1 | Visual in-store mission, found-item preview, alternative color/cut and recomputed remaining needs |
| R19 | P1 | Shoes-first locked anchor and accessories as first-class roles |
| R20 | P1 | Elevated Everyday, comfort and effort filters across aesthetics |
| R21 | P1 | Explicit abstention when no strong complete owned outfit; no padding or fabricated confidence |
| R22 | P2 gated | Optional authorized zero-cost live search with fallback, no assumed retailer coverage |
| R23 | P0 visual slice | Owner-generated art prompt kit and fixed alignment reference, replaceable pilot assets |

| ID | Status | Decision |
|---|---|---|
| D23 | AGREED | Shop should begin with category selection; suggest three useful candidates only if justified, with alternate styles/colors. |
| D24 | AGREED | In-store mode should be visual rather than text-heavy; accommodate Ross/Marshalls and affordable online retailers. |
| D25 | AGREED | Translate Pinterest outfit intent into adaptable alternatives; preserve coherent complete looks. |
| D26 | AGREED | Footwear-first outfit building; shoes and accessories included in shopping. |
| D27 | AGREED | Include comfortable, presentable, low-effort casual style; working name Elevated Everyday. |
| D28 | AGREED | Report honestly when closet cannot support a genuinely good outfit; no forced pairings. |
| D29 | AGREED | Begin visual proof with owner-generated assets using engineered prompts. |
| D30 | PROPOSED | Plan/Find/In-store/Saved modes; purchase evaluation contextual; 0–3 targets and no padded rankings. |
| D31 | PROPOSED | Start a small temporary SVG renderer with replaceable generated artwork, fixed canvas and optional flat photos. |
| D32 | OPEN | Live search provider, zero-cost eligibility, coverage, relevance, limits and secure integration. Optional only; no scanning commitment. |
| D33 | OPEN | Final artistic style, exact body measurements, asset alignment, owner/iPhone validation. |

See docs/08 and docs/09 for detailed contracts. D12 no-backend remains true for core; optional gated live search may require separate private adapter, never mandatory.

## v0.6 ledger additions (authoritative on art and tooling)
| ID | Status | Decision / update |
|---|---|---|
| D34 | AGREED | Exact relaxed front Pose A master, smooth faceless brown skin, approved illustrated approximation based on owner reference. |
| D35 | AGREED | Corrected tee's sleeve depth appearance approved on 2026-12-17 (owner: “yes this works”). |
| D36 | AGREED | Need consistency across many garments and combinations; document changes before expanding. |
| D37 | OBSERVED | Isolated product/ghost tee rejected by owner for rear collar; worn-first extraction alone still failed sleeve occlusion. |
| D38 | OBSERVED | Manually split rear/front sleeve regions and reversible item-specific body mask fixed visible cuff effect for one tee. |
| D39 | PROPOSED | Use immutable 992×1585 master, worn-first cutouts, per-contact component ordering, sparse verified combinations, versioned provenance and fallback. Native geometry and exact master are already used in replay; generalization pending. |
| D40 | PROPOSED | Next complete swappable outfit: tee + washed straight/relaxed denim + neutral retro runner, then open outer layer/accessory. Track manual time and review before bulk generation. |
| D41 | OPEN | Reliable automated/assisted extraction and mask preparation, other garment contact families, flat art mapping, interactive browser and iPhone evidence. |
| D42 | OPEN | Gate A completion; exact body measurements, actual closet inventory, style recommendations and shopping remain unimplemented. |

D34 replaces the old proposed geometry/art choices D08/D09/D31. D33 remains open for measurement, other garment alignment and device validation. D29 asset proof now uses worn-first production; D15 remains a contingent expansion target, not a commitment. Approved display image is not a measured fit or public deployment permission.
 
| ID | Priority | Requirement |
|---|---|---|
| R24 | P0 visual slice | Asset pose and mask correctness: neck, arm, hem, hands, feet and base-layer contacts must render at validated component depths or fall back. |
| R25 | P0 visual slice | Complete swappable outfit and neighboring-layer stress tests before catalog scaling; log actual time, provenance, failures and revisions. |
| R26 | P0 visual slice | Original approved master and raw artwork preserved; active masks reversible and pose/variant-specific; unsupported visual combination does not imply outfit invalid. |

## Footwear correction (2026-12-18, latest owner feedback)
| ID | Status | Decision / update |
|---|---|---|
| D43 | AGREED | Prior footwear board over-indexed on sneakers and used overlapping product angles incompatible with mannequin placement. Keep the clothing boards and previous sneaker references, but revise primary Sheet 04 to 8 named sneaker targets + 8 smart-casual/dress/relaxed/rugged footwear designs. |
| D44 | AGREED | Use a stance-oriented frontal pair as a reference with individually separable left/right shoes. Register actual production layers per foot on the immutable master, then review contacts and owned mapping. Sheet 04 v2 art generated; no new production coverage claimed. |
| D45 | PROPOSED | Specific non-sneaker mix: two loafer shapes, derby, Oxford, Wallabee-style suede shoe, Chelsea boot, work boot, suede clog. Owner may reprioritize based on real owned shoes; generic style shapes remain explicitly generic. |

## Tailoring, athletic bottoms and outfit construction (2026-12-18)
| ID | Status | Decision / update |
|---|---|---|
| D46 | AGREED | Preserve original reference sheets; add missing tailoring/dress-layer/athletic-bottom and belt/accessory coverage requested by owner. |
| D47 | PROPOSED | One focused 20-cell supplement adds 6 tops/knits, 6 bottom constructions and 8 accessories. Actual reference art generated and archived. Main collection is 84 reference cells, not 84 approved runtime assets. |
| D48 | PROPOSED | Model tuck, visible waistband, collar/closure and layering as outfit-level choices distinct from owned inventory; support full tuck first with per-waist native artwork and belt-loop depth. Add other states only when verified. |
| D49 | PROPOSED | Validate eight real style and state-change scenarios in docs/32 using registered base artwork and explicit owner mappings, before region recoloring. Retain unsupported Layout fallback. No claims of newly shipped styling functionality. |

## App catalog and data migration (2026-12-18)
| ID | Status | Decision / update |
|---|---|---|
| D50 | IMPLEMENTED, Node tested | Versioned 84-reference registry, required photo/category/color and optional contextual detail. Manual reference selection is not a production mannequin mapping; no metadata inferred. Preserve six legacy equivalents separately. |
| D51 | IMPLEMENTED, browser gate pending | Schema 2 canonical records under same IndexedDB envelope, stable IDs, unchanged original blobs and snapshots; schema-1 backup migration. New schema must not be deployed without migration/rollback verification. |
| D52 | PROPOSED | Keep unassessed new cuts/colors usable manually; extend recommendation rules later rather than falsely inheriting generic suggestions. |

## Outfit construction (2026-12-18)
| ID | Status | Decision / update |
|---|---|---|
| D53 | IMPLEMENTED, Node tested | Keep broad closet categories; assign selected garments to 13 distinct look slots using explicit subtype. Three core pieces required, all other slots optional. Preserve legacy untyped mapping and historical looks. |
| D54 | IMPLEMENTED, Node tested | Tuck choice belongs to look, not garment. Full tuck unsupported by original illustration; show Layout. Reject definite belt/waist and cropped-top/full-tuck conflicts; flag unknown belt loops/collar and two-layer fit in plain language. Allow independent swaps, locks and clear/Undo. |
| D55 | IMPLEMENTED, browser gate pending | Schema 3 construction version 1 saves immutable items, slot IDs, tuck and historical identity; schema 1/2 migration and backup. Legacy rules abstain from expanded states. Art import and versioned geometry remain Gate D, not implied by this work. |

### 2026-12-18 — versioned art adapter (implementation decision)
The owner-directed art/app separation continues. The app uses exact versioned mappings and case operations from the art export, not a generic guess from category/color. Internal review is not approval; require documented owner acceptance of exact cases before activated builds. Original photos, saved/worn history, and legacy illustrations remain independent. Recoloring and expanded offline support follow working base mapping and browser/device QA. See [checkpoint](37-art-pack-import.md).

### 2026-12-18 — deterministic typed styling (implementation decision)
Use owner-inspired style recipe families with ordinal priorities, not measured style scores. Preserve explicit tuck, accessories and locks; typed unknowns or unsupported combinations abstain and manual selection remains available. Historical assessment is immutable and includes engine/recipe version when saved by new engine. No new owner preferences inferred from photos or worn history; new recommendation types do not imply new mannequin art or a justified purchase. Shop checks the Style baseline before suggesting a core item. See [checkpoint](38-style-recipe-engine.md).

### 2026-12-18 — expanded shopping gap policy (implementation decision)
Use an explicit hypothetical target with shared Style recipes, distinguish missing core options from expansions and optional finishing, group near-identical complement records, decline to recommend when existing wardrobe evidence is insufficient. If some owned options already work, require two distinct incremental complement groups. Treat similar unavailable/archived records as a reason to review before buying. Found-piece check is manual metadata, never confirmed ownership, retailer data or a new wardrobe record. Exact-model verification remains deferred; threshold is an intentionally conservative heuristic pending owner utility feedback. See [checkpoint](39-shopping-gap-engine.md).

### 2026-12-18 — offline artwork management (implementation decision)
Keep art cache separate from shell and wardrobe database. Owner opts into verified version downloads; preserve partial validated chunks for repair, retain up to three immutable scoped versions (32 MiB each), serialize writes with Web Locks, explicitly remove only artwork bytes. Historical metadata stays intact even when art unavailable. Browser without required APIs may view online instead. Keep old registry entries if historical rendering needed; no implicit migration, no new owner-approved art or deployment. See [checkpoint](40-offline-artwork-management.md) and [art handoff](41-art-session-next-assignment.md).

### 2026-12-18 — consolidated app correctness (implementation decision)
Reject invalid historical IDs/revisions and damaged or mixed-build cache bytes; do not silently coerce or substitute. Undo respects the current occasion and garment identity, and actual worn photos must match exact current historical identity. Opaque contexts do not attempt art downloads. Preserve manual Layout fallback, genuine photos and old history. Verify at actual browser/device gate before a new private deployment. See [QA checkpoint](42-consolidated-app-regression.md).
