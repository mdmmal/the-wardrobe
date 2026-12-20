# Phase 4 — independent pinned artwork browser golden QA

December 20, 2026 · App lead · main base 3c970e9. Read-only art branch; no application runtime, master, production registry, approval, or deployment changes.

## Scope and source identity

- Art export v0.6.0 at `b9971eab16dd079289d3e738f19f732c716f8e3f` (manifest blob `8d85c4038bfc554407fa7d88b748da5b93110af0`, SHA-256 `dc4c0c8ba75f474cef9308f8d9a112291a9c72fe0853269456f8f6f2ba5b900b`). Current manifest: 65 assets, 169 parts, 335 exact cases (191 internally reviewed, 136 candidate, eight legacy-candidate); zero owner-approved new cases.
- Compared prior v0.5.0 manifest at `5b2a196ca271356bfd7d98258812c131156a1268`: retained 59 assets, 153 parts, 311 cases and immutable 992×1585 master pose. Fetched selected 90 part PNGs, independent renderer and manifest from pinned source with Git blob SHA checks; reused unchanged master. No new art bytes tracked on main.
- [Pinned selection](../app/fixtures/art-phone-review-v06-selection.json) contains 17 previously reviewed top cases and 12 representative shoe/hem, belt/tuck, collar/tie/knit, sock exposure and accessory cases. QA pack `61b46831bc5c00fffbfe84261522cfa0c13808bca097995775e06583f8c4a1ff`: 29 cases, 90 parts plus master, 13,333,016 bytes. Candidate assets/cases are not promoted.

## Mechanical and native browser evidence

The independent source renderer and app compositor agree on every native RGBA byte in **29/29 cases**; all 17 recorded docs/65 native hashes also match. Native audit resolved 24 all-reference synthetic combinations; five mixed-legacy cases were not tried by that resolver audit but **all 29** resolved in the actual app. See [native evidence](../app/qa/evidence/2026-12-20-art-handoff-native.json).

Opt-in [review runner](../app/art-phone-native-review.cjs) compiles the exact selection into a synthetic, isolated QA registry on a loopback server. It confirms the ordinary production registry rejects this QA pack. Default generated QA HTML is patched **only in memory**; no production pack, shell or owner data is modified. Synthetic exact metadata and generated test PNGs are saved using the actual store; draft setup selects exact slots programmatically; the later shoe swaps use actual clickable controls. Real app browser renderer/loader and CSS dimensions exercised in Chromium 152.0.7977.0 (explicit alternate executable), not iPhone Safari.

All 29 cases at 390×844 and 320×844 pass (**58 comparisons**); three actual shoe swaps plus their baseline and two cold-cache replay frames bring the total to **64**. The actual decoded runtime JPEG at 660×1055 and the independently composed golden, normalized to the same JPEG presentation, are resampled to measured contained display sizes (253×404 and 223×356). Compare full RGB and normalized collar (9–27%), waist (34–59%), foot (78–100%) regions, and assert the image is within the visual frame. This is scaled pixel fidelity, not a screenshot-based or subjective fit review.

| Region | Worst mean absolute channel error (0–255) | Max fraction pixels with any channel error >12 |
|---|---:|---:|
| Whole | 0.14676 | 0% |
| Collar | 0.09727 | 0% |
| Waist | 0.26311 | 0% |
| Foot | 0.09699 | 0% |

Fixed thresholds: whole mean ≤1.5 / ≤1.5% pixels above 12; contact regions mean ≤3 / ≤3% pixels above 12. Zero runtime page errors or rejected exact selections. The two-width pixel comparison uses CSS-measured dimensions and canvas resampling; it does not substitute for visual owner approval or native iPhone/WebKit behavior.

Verified actual browser Cache Storage download of all 91 exact PNGs; online reads do not implicitly retain the pack. After closing the first page, a fresh page in the same disposable browser profile composes two representative frames with the artwork transport blocked and no artwork network requests. After explicit cache removal and frame-cache clearing, transport refusal triggers the app's explicit unavailable state and original-photo Layout; selected slots and synthetic record revision, record data, history, and exact original photo digests remain unchanged. This is art transport isolation, not a full disconnected shell/install test. [Browser golden evidence](../app/qa/evidence/2026-12-20-art-phone-golden-chromium152.json).

## Reproduction

Use trusted pinned art and prior manifest checkouts (with unmodified sibling `outfit-v09/assets` master); keep them private and out of production. Run ordinary default build (no imported pack):

```sh
npm ci
npm run build:app
NODE_PATH="$PWD/node_modules" node app/art-phone-native-review.cjs \
  "$ART" b9971eab16dd079289d3e738f19f732c716f8e3f \
  "$PRIOR_MANIFEST" app/fixtures/art-phone-review-v06-selection.json \
  --chromium-executable=/absolute/path/to/chromium
npm test
node app/browser-runner.cjs --chromium-executable=/absolute/path/to/chromium
npm run status:check
```

## Acceptance boundary and next assignment

Full current source regression: 34/34 commands / 136 PASS lines; full alternate Chromium: 11/11 scenarios / 372 checks ([evidence](../app/qa/evidence/2026-12-20-art-review-regression-chromium152.json)). Release 68e3cbe0aa30da25b64c and QA 0e87082a1b5a0f1d8b64 unchanged; exact old/current release rehearsal previously passed on this same shell (docs/75), not rerun in this test-only increment. No defect reproduced in this sample; no app code changes needed. Not all 169 parts or 335 cases were tested, no owner-approved expanded artwork is available, and these comparisons do not establish garment realism, universal contacts, colorway support, or actual fit. Owner/device/hosted CI and WebKit evidence remain deferred. Checklist 4.3 remains partial for owner contact review; 4.8 source-complete/verified in isolated desktop Chromium, awaiting owner/device acceptance. Next independent assignment: Phase 3 / item 3.6, actual browser saved/worn history across pinned QA-only art-pack versions, exact historical replay and failure if historical art is unavailable, never silent remapping. Keep approved UI, existing six, wardrobe/photo bytes, history, privacy and prior live release unchanged.
