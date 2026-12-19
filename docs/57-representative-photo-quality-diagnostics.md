# Representative photo-preparation diagnostics
December 19, 2026 • Gate B • Source checkpoint following guided capture (638f023).

## Method
16 deterministic 320×400 opaque garment-shaped rasters with separately generated exact binary subject masks. Shapes include short-sleeve top, trousers, jacket/knit and paired shoes. Plain contrasting backgrounds, stripe pattern, mild gradient/noise, enclosed logo, stronger gradient, clipping, near-identical colors, cast shadow, detached/touching clutter, enclosed open background and textured surface. Run the actual bounded `isolatePixels` algorithm, compare candidate alpha against the known mask, and assert immutable source pixels. Candidate retention = garment pixels retained / all true garment pixels; precision = true garment pixels retained / all retained pixels. Declines have no mask score. Seven straightforward scenes require at least 98% of each metric; clear failure cases require refusal. Challenge cases report metrics without claiming that the algorithm solved them. These manually authored shapes are not actual garment photographs; neither these results nor 84 illustration cells establish real-photo accuracy.

```sh
node app/photo-quality-review.cjs /tmp/wardrobe-known-mask
node app/photo-isolation-review.cjs /tmp/wardrobe-reference-review
npm test
```

The first command writes case-level metrics and a before/known-mask/candidate contact sheet outside tracked source. All 16 cases also run within the normal suite. Inspected baseline contact sheet as well as quantitative metrics.

## Findings and correction
Baseline: 7 clean exact candidates, 4 declines, 5 materially imperfect candidates. One small detached object survived because two components are allowed for shoe pairs (97.3% precision). Added a conservative refusal when the second largest foreground component is at least 2% of retained foreground but smaller than 15% of the largest. It never silently removes the secondary region; the user can keep the original or reframe. This is a deliberately bounded heuristic, not semantic recognition: an unusual authentic multi-part garment could be declined and very small or similarly sized clutter may still pass. Balanced paired shoes retain exact masks. Explicit preview text now asks owner to compare against original for missing material, retained shadows and other objects; keep background if unsure. Original and stored derivative formats stay unchanged.

Post-change:
| Cases | Candidate retention / precision or disposition |
|---|---|
| Plain tee, light tee/dark background, patterned knit, wide trouser, shoe pair, mild gradient, enclosed logo (7) | 100% / 100% each |
| Strong gradient, clipped sleeve, uniform low contrast, detached clutter, textured surface (5) | Declined |
| Near-background sleeves | 81.6% / 100% — lost both pale sleeves |
| Side shadow | 100% / 88.0% — shadow retained |
| Touching clutter | 100% / 97.4% — attached object retained |
| Enclosed open background | 100% / 93.5% — hole retained |

The four remaining challenge candidates are incorrect despite the existing color-stability guard. A matching-background sleeve can be indistinguishable from actual background; removing an enclosed matching region would also delete a real matching-color logo. Do not tune these away at the cost of legitimate fabric. No automatic mask use; human comparison and native photo/manual framing remain essential. No learned model, remote service, ownership inference or claimed garment recognition. Broader semantic segmentation requires a representative photo corpus, source and license review, measured local iPhone resource costs and owner utility; not justified solely by failed generated shapes.

Re-run existing 84 illustration diagnostics after correction: 14/16 tops, 12/16 knitwear/outerwear, 0/16 bottoms, 16/16 shoes, 4/20 supplements offer candidates (46 total, same board-level counts as docs/50; not accuracy). Existing key cell regression tests and manually wider trouser crop still pass. Full `npm test` EXIT 0 (includes source/build, original mannequin, storage/history, new capture, Shop, PWA, runner infrastructure). Actual native test runner exit 2, 0/10 run because Chromium executable unavailable; current build 9d36a0d2375326221d97. Native iPhone performance and owner photo review still deferred. No app deployment, new art import or private photo access.

## Next
Review current independent art manifest against the existing import contract (read-only); if compatible, prepare an isolated mechanical QA/approval sequence, not a production import or inferred owner approval. Continue independent hardening of actual app failures and current-build native browser verification where possible. Gate B remains partial pending real camera/photo quality/utility. Do not expand photo-recognition or live retail complexity based only on synthetic evidence.
