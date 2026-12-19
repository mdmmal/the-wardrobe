# First actual desktop browser run and QA corrections

Owner-reported terminal result, December 18, 2026 (Central time), on the owner's Mac. This is the first current expanded-app browser evidence. Source revision: `4a985acb4677d489607289a70a37af154f2cfafc` (the pre-correction runner). Generated QA app build `640b52bfa6edd1bfb4b7`; generated release build `37debb6c4529eb86ecb0` (not deployed). Playwright Chromium 151.0.7922.34, macOS, synthetic localhost only.

## Recorded outcome

| Scenario | Owner-reported result |
|---|---|
| Foundation (real IndexedDB) | PASS |
| Intake | PASS |
| Catalog | FAIL at cut-edit assertion after seven preceding checks passed |
| Construction | PASS |
| Matcher | PASS |
| Shop | PASS |
| Looks | PASS |
| Mannequin (original six) | PASS |
| Art offline (synthetic PNGs) | PASS |
| PWA | FAIL at runner's readiness call (undefined variable); subsequent offline/update assertions not reached |

8/10 complete actual desktop scenarios passed. The catalog's schema-1 read/first-write, explicit reference/model, original and historical photo preservation, and model search checks passed before the failing assertion. QA still has two incomplete scenarios. The owner-reported build's eight prepared compositions had zero pixels with error above 12 and maximum channel error 2–3, consistent with small platform raster differences (previous Linux max 2). No owner wardrobe, new art, actual phone, installed iOS app, real in-store or release evidence is established.

## Investigation and corrections

- **Catalog:** The test checked the entire document for `.reference-summary` after changing the fit. The item detail modal intentionally remains in the DOM when closed, and still contains its original read-only reference summary. Scope the assertion to the active edit form under `#main`; first prove the explicit reference is present, then check the correct Wide selection and absence of the form reference. After saving additionally assert the selected cut, same ID, no art mapping and exact original photo bytes. The real UI-action integration test now reproduces the retained hidden detail sheet, shows that the active form does unlink the reference, and verifies committed metadata and photo bytes. This points to a harness defect rather than a demonstrated production catalog failure; the repaired real browser scenario still needs to pass.
- **PWA:** The runner's `ready(build)` attempted to pass the undefined Node-side variable `b` to Playwright, before the browser predicate could execute. A dedicated readiness helper passes the explicit build into the serialized predicate. Node regression runs that predicate with the correct/wrong build, readiness and controller states. Print every completed PWA step and safe readiness diagnosis on failure. The actual worker sequence remains unverified until rerun.
- Added a focused rerun option. Skipped scenarios are explicitly not-run in separate `browser-chromium-focused.json`; the original full-run evidence remains intact. A successful focused run is not a full release gate.
- Dev-environment `npm test` passed again, including new regression assertions. No production UI, data schema, geometry, art package or deployment changes. Browser executables still unavailable in this environment; corrections require the owner's actual Mac run.

## Rerun on the owner's Mac

The original `npm run test:browser` hit Apple Silicon architecture mismatch when launching Python (ARM64 Pillow vs x86_64 process). Explicit native build succeeded. Use this from the existing checkout while the virtual environment is activated:

```sh
git pull --ff-only
arch -arm64 .venv/bin/python3 app/build.py && node app/browser-runner.cjs --only=catalog,pwa
```

When both targeted cases pass, run `node app/browser-runner.cjs` to collect one complete current-build 10-scenario report. Optionally keep a copy of the previous full JSON before overwriting it. If a case fails, share the terminal log and corresponding synthetic JSON. Do not repeat package installation unless needed.

## Tracker implications

Actual synthetic Chromium passed foundation, intake, construction, matcher, shop, Looks, original mannequin, and synthetic art cache. Gates A/B remain incomplete until corrected catalog passes. Gate C source and synthetic browser construction checks now pass (real owner use unverified). E/F desktop synthetic browser tests pass; actual outfit taste and shop usefulness still pending. Gate D expanded owner-approved pack and real rendering/contacts remain separate. Gate H still requires completed catalog/PWA checks, private release candidate and target iPhone trial. Continue art branch independently.
