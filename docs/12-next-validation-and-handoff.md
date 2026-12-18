# 12 — Next proof-of-concept assignment and stop rules (v0.6)
Owner has accepted the single-tee corrected sleeve appearance; wants consistency across many assets and combinations. No additional user decisions necessary to prepare the following experiment. Proposed exact garment choices and effort targets are author recommendations, not user purchases or locked style decisions.

## Deliverable for next session: one full, swappable outfit plus contact evidence
- Read this, docs/10 and docs/11, then spec/renderer-assets-v06.json and current master-geometry.json.
- Reuse exact master file and accepted tee. Do not regenerate master. No new full catalog.
- Build next top-bottom-shoe proof in this order: relaxed straight washed dark denim; neutral retro runner or cream/gray low-top sneaker pair; one additional alternate bottom or shoe shape (only after first works). Use worn-first generation one at a time, extraction, manual or verified deterministic mask. If possible use current tee as visual context for denim but remove it from bottom-only output. Generic sample art, not actual owned items.
- Inspect waist, hems, feet/toe coverage and hands at 100% on both stages. Check source alpha; reveal rear fabric only where anatomically appropriate. If original base/shape incompatible, reject or revise, not arbitrary body erasure.
- Add node/browser test fixture for active garment swap and component order. When removing garment, ensure its mask is removed; compare base to exact immutable master. Render failed preview and corrected preview; measure pixels/shape where applicable. Do not assert correct appearance beyond what was inspected.
- Record actual generation attempts, hands-on preparation time, any alignment correction and tested combinations per asset; do not fabricate time or default success. Update metadata and evidence before owner review.
- Prove one complete head-to-foot layered outfit that stays coherent when user swaps one bottom or shoe. If no second variant works, report partial fail honestly. No catalog expansion yet.

## Suggested acceptance matrix (proposed, all pending unless stated)
| ID | Test | Pass requirement | Status |
|---|---|---|---|
| A00 | Base identity | Current approved RGB/alpha bytes and native canvas; original hash checked | passed in isolated v0.5 replay |
| A01 | Crew tee collar & base shoulder | No back collar or visibly protruding charcoal tank; masked and unmasked comparison | visually inspected v0.4, carried into v0.5 |
| A02 | Short sleeve depth | Arm visibly intersects sleeve; inside lip not painted across exposed arm; only local cuff pixel changes | **owner-approved v0.5 single tee** |
| A03 | Bottom baseline | Neutral shorts fully covered by intended denim, stance intact, no independent hands | pending |
| A04 | Shoe pair | Foot silhouette and bare toes hidden; natural orientation and sole placement | pending |
| A05 | Top + bottom | Untucked hem/waist overlap plausible and no exposed neutral base | pending |
| A06 | Bottom + shoes | Natural hem breaks; shoes show correctly on both feet | pending |
| A07 | Tee + jeans + shoes | All contact masks and order coherent together | pending |
| A08 | Swap alternate bottom/shoe | Canonical state change, previous mask reset, exact same body reference, no stale layers | pending |
| A09 | Outer + base top, accessory | Natural opening, sleeves/cuffs, hands and jewelry with no hidden interior issues | pending |
| A10 | Fallback | Deliberately unsupported visual pair uses Layout/photo; style recommendation unchanged | pending |
| A11 | Live browser | Operate actual HTML interactively; no console errors or wrong state | pending for depth viewer |
| A12 | iPhone | Swaps and transitions/reduced motion, memory, touch, offline restart where PWA available | pending |
| A13 | Asset throughput | Log prep and generation burden across 4 additional families, owner reviews whether sensible | pending |
| A14 | Three benchmark looks | Owner endorses three complete looks, plus Everyday use without forced layers | pending |

## Reviewer choices after next proof
- Continue if quality and effort acceptable, add one new contact family at a time.
- Simplify if mask burden too high: limited curated silhouettes, fixed verified variants and true photo-first layout.
- Stop mannequin expansion if no credible pairing after small iteration; don't turn this into a 3D garment simulator, model-training or SaaS project. Core shopping and outfit logic can still proceed using actual photo layout and verified generic illustrations.

Owner review asks: does the overall look feel like a figure actually wearing clothes, do swaps preserve style/visual integrity, are flat photos useful, and would this help you style/shop?
