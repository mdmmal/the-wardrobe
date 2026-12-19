# The Wardrobe — consolidated shopping decision and next development handoff
December 19, 2026 • Application track (`main`) • **Owner-approved product direction, not implemented**

**Continuation update:** the original planning brief below is retained. App main now has metadata-assisted reference suggestions ([docs/53](53-assisted-reference-matching.md)), the pure order planner ([docs/54](54-order-planner-core.md)) and contextual Shop UI ([docs/55](55-contextual-order-planning.md)). Full source tests pass; actual current browser, iPhone and owner online shopping acceptance remain open. Use docs/55 for the next assignment. No release or live retailer provider.

## 1. Product decision

Owner feedback: online shopping is more practical when several purchases can be ordered together; shipping, size availability and the burden of managing many orders matter. The Wardrobe must eventually plan a useful basket, not just recommend individually attractive garments.

- **Consolidated mode — default:** prioritize a coherent basket from at most two retailers. Show a useful smaller basket or an unfilled target rather than silently adding a third retailer. An explicit user change to retailer constraints may permit a separate plan; never silently relax the chosen mode.
- **Single-store mode:** choose one retailer and build a basket entirely from it. Let the owner change the retailer if useful coverage is unavailable; never automatically substitute another retailer.
- **Budget optimization:** compare total order cost, including per-retailer shipping, confirmed discounts, minimum-order/free-shipping thresholds, and tax where known. The objective is useful wardrobe improvement within budget, not maximum spending or item count.
- **Size-aware alternatives:** when an exact desired variant is unavailable, prefer an appropriate, size-compatible replacement from the same retailer. If there is none, leave the target open or propose a separately authorized plan. Do not treat the nearest listed size as a confirmed fit.

These are approved future requirements under **Gate F** (shopping assistant), not requirements to ship the existing basic private MVP. Preserve the existing zero-to-three justified wardrobe targets and manual in-store found-piece flow. A target is an unmet wardrobe need or a useful alternative, not a mandate to buy all three. Planning a basket should use distinct justified needs and should not count the same styling improvement twice.

## 2. Scope and honest data contract

The current Shop in `app/shop.js` and docs/39 evaluates category/reference candidates using actual owned complements, duplicate restraint, and the same typed style recipes as Style. It has no retailer-product data provider. Keep gap selection separate from the proposed basket planner. Do not weaken the existing abstention gate to make shopping lists look fuller.

First implementation should be an **offline, deterministic, manually populated candidate/basket planner**. Let the owner enter or confirm offers they find (e.g. paste a product URL and fill a small editable card). Pasting a URL alone proves neither listing details nor stock. Later investigate optional free, reliable retailer data only with explicit approval; no scraping, paid service, account connection, automated checkout, invented retail listing or cloud wardrobe. Prefer owner-chosen retailers and allow any retailer, not only the original store list.

Proposed minimal data contract (review against the current domain/persistence schema before coding):
- **Target:** existing target ID/spec, actual owned complement IDs, role/type, desired silhouette, material/palette/occasion constraints, evidence of incremental usefulness.
- **Offer:** unique candidate ID, canonical retailer ID/display name, product URL or manual item description, exact chosen size/color variant, optional product photo/reference, price in integer cents and currency, variant-specific size availability (confirmed available, confirmed unavailable, unknown), source/provenance and last observed time. Keep actual product photos, owned photos and generic images visibly distinct. Never turn an offer into an owned record by evaluating or selecting it.
- **Size preference:** user-confirmed waist/inseam, shirt size and brand/garment-specific fit notes or measurements where available; exact-size evidence is optional and editable. Size labels are not interchangeable across brands, rises or fits. Do not require body measurement entry for browsing targets. 34×34 jeans is a useful illustrative owner-specified starting point, not a guaranteed size for all trousers; tops vary by brand. Do not hard-code personal measurements in production fixtures or infer fit from height alone.
- **Retailer terms:** manually observed merchandise minimums, shipping method/fee and free-shipping threshold (including whether based on pre/post-discount subtotal), discounts with eligibility and expiration or confirmed net amount, optional tax estimates, currency and observation time. Unknown terms stay unknown; do not invent a zero shipping charge, tax or discount.
- **Plan:** chosen mode/retailer(s), budget, selected offers linked to justified target needs, retained user locks, item and per-retailer subtotals, discount/shipping/tax breakdown, known/estimated/unknown total status, alternatives and unfilled targets. Preserve original offer evidence as of evaluation; let the owner refresh/confirm. Start with session-local drafts; introduce stored lists only if validated as useful, with versioned backup/migration and delete/edit behavior. No source-control storage of private lists or prices associated with owner records.

Availability is evidence about a particular variant at an observed time, not a live guarantee. Unknown stock or fit may be reviewed as conditional, not represented as confirmed purchasable. Same item in the wrong length (e.g. 34×32 vs required 34×34) is not a valid substitute without explicit owner override. Keep size/fit, wardrobe compatibility and visual mannequin support independent.

## 3. Proposed planner and interaction

Retain Shop's present image-first "find a gap" and "check a found piece" entry points. Add a contextual **Plan an order** mode, not another main navigation tab. Default Consolidated; switch to Single store; enter total budget and optional favored retailer(s). Continue quick category-first shopping without configuring a basket if desired. Use a mobile-friendly retailer-grouped list with actual candidate size, price status, one concise owned-wardrobe reason, substitution and remove controls. Show estimated/known subtotal and shipping per group, order count, remaining budget and missing/unknown information. No checkout integration.

Proposed ranking contract:
1. Validate useful distinct targets through the existing wardrobe checks, enforce chosen retailer limit, size hard constraints/availability, currency, user locks and budget where costs are known. Exclude explicitly unavailable variants from eligible selections. Never silently select an item with no useful outfit contribution.
2. Prefer wardrobe coverage and appropriate complementary items over cheap redundancy, then fewer retailers, lower total landed cost and better fit/variant evidence; deterministic tie-break. Unknown cost or size evidence marks provisional review, not an optimized payable basket. Do not fabricate savings or use opaque confidence scores.
3. For a candidate substitution, retain compatible locked picks; try the same retailer first and re-evaluate the complete basket, wardrobe utility, shipping threshold, discount eligibility and total. A better fitting lower-cost replacement may change shipping. Explicitly disclose conflicts with a locked pick or retailer constraint. If no appropriate substitute, abstain rather than invent a listing or fit.
4. Calculate retailer-specific subtotals, eligible discounts, shipping and tax separately then sum. Use cents and validated nonnegative amounts/discount caps; when a threshold rule or costs are unknown, do not call it free shipping or "within budget" unconditionally. Purchases should not be added solely to reach a free-shipping threshold. Display the true incremental cost and wardrobe benefit when considering an extra justified piece.
5. Allow a one-store result when sufficient, a two-store result where materially useful, or a smaller/no-match basket. Offer explicit alternate plan review, not silent third retailer or budget increase.

Example (synthetic, not real stock/prices): two useful offers from one retailer cost $45 and $40; shipping $8 under $75 in eligible merchandise. A confirmed $15 discount may reduce the qualifying subtotal to $70 under a post-discount policy, so shipping becomes $8 and known pre-tax order total is $78, not $70. A second retailer's separate threshold must always be evaluated independently. If taxes are unknown the final total is not guaranteed. A cheaper candidate with no suitable size is not a better order.

Acceptance cases:
- [ ] Default consolidated result never exceeds two canonical retailer IDs, including different URLs/aliases for the same store; strict single-store plans never mix retailers.
- [ ] Single retailer preferred when useful and comparable, two retailers allowed when justified; no fill-to-budget/filler shopping; no recommendation when closet evidence is insufficient.
- [ ] Exact size/length unavailable → same-store suitable variant alternative first, or open target; unknown availability/fit stays conditional. Brand-specific labels remain distinct; explicit override is reversible and explained.
- [ ] Shipping, qualifying subtotal, discount eligibility, threshold boundaries, separate order charges, tax uncertainty, currency, unknown amounts and exact budget boundaries tested with synthetic figures. No misleading "within budget", stock or savings statements.
- [ ] Basket recalculates when swapping/removing/locking offers; an infeasible lock/constraint gives an honest explanation. Avoid double-counted needs, duplicate owned clothing and multiple copies of the same offer.
- [ ] Existing category-first zero-to-three Shop, found-piece and owned Style remain usable without this planner; no sample/hypothetical product becomes owned or mannequin-mapped. No external requests needed.
- [ ] UI usable at phone size with clear photos, readable budget breakdown, accessible controls and reduced motion; match existing Design 03. Actual owner tries one real online shopping decision; capture voluntary size/cost corrections and whether number of orders is materially reduced.

## 4. Development handoff — where the app actually stands

Starting source checkpoint observed before writing this document: `main` commit `8a0693da93919fe9abfcc6155946231bbd7f2bfa` (local photo color assistance, docs/51). Read latest main again before editing; the art branch may independently advance. This is not a release approval.

| Workstream | State at handoff |
|---|---|
| Design 03, foundation, catalog, canonical outfit construction, Style, Shop, Looks, backup | Source implemented and previously exercised with synthetic desktop scenarios. Maintain the existing product and four primary destinations. |
| Desktop browser/PWA baseline | Owner Mac Chromium 10/10 on `665496c` (docs/47), all 11 PWA checks passed; owner-private Site v3 published from that source. Does not certify later source changes. |
| Photo intake improvements | Docs/48–51: visible swatches, reversible crop/rotate, conservative clean-background cutout, optional color-patch/tone sampling and explicit user confirmation. Full source tests recorded passing; current-revision actual browser and iPhone unverified. |
| Assisted catalog matching | Next independent app task. Metadata-first reference alternatives with reasons and abstention; do not confuse catalog shape reference with accepted mannequin mapping. No proven semantic image recognition. |
| Actual wardrobe/device | Owner is away from clothes and deferred real garment/worn-photo test. Keep Gate H and real wardrobe utility pending, not waived; continue independent synthetic work. |
| Mannequin | Technical art lead owns `art/mannequin-integration`. Main has versioned importer and offline pack management (docs/37,40); original six/eight supported benchmark cases preserved. No new owner-approved art pack activated. Check latest art report/manifest rather than assuming the Dec 18 progress snapshot still reflects current art coverage. |
| Consolidated shopping | Approved direction above, planning only. No basket/retailer/availability implementation or test claimed. |

### Next execution order (main application session)

1. **Reorient, do not restart:** read `AGENTS.md`, `README.md`, docs/34, docs/39, docs/47–51 and this doc, then relevant implementation/QA files. Inspect latest commit, existing branch and uncommitted changes. Read older docs linked where relevant. Preserve actual data and source, don't recreate the app or redesign the MVP.
2. **Complete assisted intake reference recommendations:** use confirmed category/type, cut, construction, material, model and color context to produce a few useful explainable catalog equivalents; support manual browsing/skip/correction/unknown and conservative refusal. Crucially, reference-only results cannot enable mannequin art; exact shoes cannot be inferred just because sampled colors match. Test known/ambiguous/conflicting metadata, edit invalidation and legacy history, original/derivative byte retention, sample-vs-owned and UI interaction. Keep visual palette and current preparation tools.
3. **Verify intake and release gates:** run full source suite after changes and current browser suite if browser executables are available (including new intake path). If unavailable, record NOT RUN with reason; preserve actual iPhone/photo/utility acceptance for when the owner is near their clothes. Keep the prior safe release until new work has evidence and authorized publication. No secure-transport bypass. Do not automatically deploy a source checkpoint. Later optional outline camera guides by garment type and broader local segmentation/visual-semantic match need independent feasibility/quality tests; never falsely claim blanket background removal or recognition.
4. **Begin consolidated shopping increment** after the intake reference suggestion milestone and relevant regression checks, without blocking independent development on deferred owner trials. Audit existing `app/shop.js`, `app/shop-test.cjs`, `app/shop-qa.js`, model/UI, store/backup if needed; design small pure planner and tests first; manually entered synthetic offers and cost/variant/retailer constraints; then integrate a focused Shop flow. Preserve current zero-to-three gap targets and its nonmutating counterfactual checks. No live data provider until separately justified and approved. Do not require this enhancement before the baseline owner MVP trial. Later persistence/data sourcing are scoped only after the basic local planner is proven and reviewed.
5. **Work independently of art:** follow docs/33 and 41, coordinate only pinned owner-approved exports when available. Do not merge the art branch wholesale, generate/repaint the master, promote reference art as fitted, or retest everything in the art session. Validate imported representative cases, fallback, historical snapshot/version retention, offline and device performance. Material-aware recoloring follows validated base compatibility and art masks per Gate G.
6. **Review evidence and update plan:** ship small reversible commits to the authorized app branch, include actual pass/fail/not-run and open limitations in changelog/checklist. Do not repeatedly ask the owner to approve agreed routine development. Only request input for materially new design/data/price/fit or release decisions and actual owner device/garment acceptance. Never commit real photos, private inventory, measurements, shopping history, secrets, backups or private QA screenshots. Maintain local-first privacy.

### Reproduction commands

From the repo root with Node 22+, Python/Pillow and repository dependencies installed (see app/README.md):
```sh
npm test
npm run test:browser
```
The browser runner builds the current app and exercises ten isolated synthetic test scenarios. If missing executables, install with `npx playwright install chromium` on the approved test machine; optional WebKit per docs/43. On the owner's Apple Silicon Mac, the earlier Pillow/Rosetta mismatch was avoided by running the build with the known working native Python environment:
```sh
arch -arm64 .venv/bin/python3 app/build.py && node app/browser-runner.cjs
```
This is only a fallback for the previously confirmed local architecture issue, not a universal requirement. See docs/47 for actual baseline run. Keep synthetic browser evidence under ignored `app/qa/local/`. Use test fixtures, never the owner's actual database. When the owner is available, conduct the physical iPhone and real-closet trial per docs/29, 34, 47; preserve backups and do not overwrite real history.

## 5. Paste into a fresh development chat

> Continue development of The Wardrobe, repository mdmmal/the-wardrobe. You are the application lead; work on latest main, not art/mannequin-integration. Read AGENTS.md and README.md, the master production checklist docs/34-master-production-checklist.md, and docs/52-shopping-consolidation-and-development-handoff.md first, then its linked checkpoints and the actual source/tests. Inspect current repository status before changing anything. The owner approved Design 03, a local-first private MVP and the newly planned consolidated shopping default (max two retailers; strict single-store mode; complete order-cost calculation; size-aware same-retailer alternatives). New shopping behavior is planned, not implemented. First finish metadata-first assisted intake/reference matching from docs/51 and its regressions; then begin the small manually populated deterministic consolidated shopping planner in Gate F, in the order specified in docs/52. Continue non-gated work; real wardrobe, authenticated iPhone and owner acceptance are deferred until I am available, never mark them passed without evidence. Keep actual photo, catalog reference and confirmed mannequin equivalence distinct. Preserve existing six/eight-case mannequin support, approved UI, data/history, backups, offline privacy and abstention. Art integration has its own chat/branch; only import pinned, accepted packs under the contract. No paid backend, fake stock/prices, live scraping, public deployment or invented approval. Build/test in small milestones, write actual source changes and documents into the repo, maintain the checklist and report exact commits, tests (including not-run), limitations and next step. Don't redesign the app or request repeated routine authorizations.

## 6. Status of this planning change

Documentation only. The current application, release, art files and retailer integrations are unchanged. No new acceptance case above is marked passed. Track implementation/verification with the existing checklist and separate source checkpoints.
