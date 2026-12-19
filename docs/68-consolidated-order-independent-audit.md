# Gate F — independent consolidated order planner audit

December 19, 2026 · Application lead, main · Source verification only

## Scope and checkpoint
Started from main `9fee25eff6d539d4b944f7f3d3d1878a29a2f18d` (docs/67). Re-read the handoff and shopping checkpoints (docs/52, 54, 55) and master checklist. The accepted scope remains a private, local/manual session-only USD draft from at most three justified wardrobe needs, at most two retailers by default or exactly the chosen retailer in single-store mode. No retailer connection, checkout, owner records, or deployment. Art integration remains independent.

## Reproduced failures and fixes
1. A $20 basket with a $50 order minimum and unknown before/after-discount basis returned `unknown` rather than the required `unmet` (pre-fix assertion failed). This could present an impossible basket as conditional. Order totals now bound the possible qualifying subtotal using nonnegative prices and capped discounts. A threshold is met or unmet only when all compatible subtotal/basis possibilities agree; otherwise it stays unknown. This also correctly resolves invariant free shipping, $0 fees and known discount eligibility when other prices are missing. It does not infer missing prices or undisclosed retailer terms.
2. Two otherwise eligible offers for separate wardrobe needs at the same retailer had the same title, one entered with an optional product URL and the other without it. The pre-fix test counted two distinct purchases instead of one; duplicate identity now checks exact normalized product keys or the Unicode/case/whitespace-normalized retailer/title where either listing URL is missing. The review text discloses this possible duplicate, rather than silently filling both needs. Distinct explicit listing keys can still represent separate products. This intentionally errs toward restraint: unrelated products with identical titles and missing URLs may be declined; different explicit URLs may still alias the same product. No claim of retailer-level product identity verification.

No changes to approved layout, photograph processing, mannequin, storage/schema, outfit snapshots, pricing sources or release.

## Independent reproducible tests
`node app/order-planner-audit-test.cjs` uses a deterministic seeded oracle, not the production enumeration or cost helpers: integer BigInt cent arithmetic, explicit before/after possibilities, bitmask and independent large-case enumeration. Tested:
- 3,000 fully priced order-cost cases, including discounts capped at subtotal, threshold boundaries, shipping, minimums, estimated tax and exact cents.
- 4,260 sampled completions of partial-price/basis cases. Checked that known minimum cost is a lower bound and a claimed determinate result agrees with these completions. This is sampled coverage, not proof over all possible missing prices.
- 601 shopping drafts across 203,310 enumerated subsets, including a maximum 30-offer fixture; compared known/estimated and conditional winning baskets, category need uniqueness, store count, size/stock checks, exclusions, locks, same-store replacement, budget and tie-breaks. Tested reversed input order and input preservation.

Focused regressions in `app/order-planner-test.cjs` include the two observed defects. Production Shop action VM tests in `app/integration-test.cjs` execute the real handlers for definitely unmet minimum, invariant freight, and possible duplicate warning without closet/history writes. The actual browser Shop scenario in `app/shop-qa.js` now checks minimum/basis and shipping after updating terms. `npm test` includes the independent audit and passed (exit 0).

Current native browser runner source build `dc3b1bec6f6498428d7d`: 0/10 scenarios executed; all NOT RUN, Playwright Chromium executable unavailable. No real browser layout, real retailer data, shipping promotions, taxes, size/fit, customer decision quality or iPhone validation inferred from these tests. Previous private Site browser acceptance is evidence for its own source revision only.

## Gate / next assignment
Gate F local consolidated ordering is implemented and independently source-audited over the declared finite model. Gate F owner-facing usefulness and native/device acceptance remain OPEN. Gate H is also OPEN. Do not make fictitious live stock/price or total guarantees: recorded terms must be verified by the owner and tax estimates remain estimates. Owner garment and device trials remain deferred, not waived.

Next: Gate E independently challenge the existing wardrobe style/Shop evidence rules with varied synthetic inventories, explicit hard constraints, complex garment categories, insufficient facts and abstention; correct reproducible defects only. Run current native regression when an executable is available. Review versioned art colorway evidence only when supplied. No production deployment, branch merge, data acquisition expansion or new infrastructure.
