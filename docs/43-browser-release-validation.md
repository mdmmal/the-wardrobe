# Browser release-validation runner

**December 18, 2026 — Phase 4, integration/QA.** Source and test infrastructure implemented; no new deployment. Application lead stays on main; art integration continues independently.

## Why

The last checkpoint passed the complete source/Node suite and a cross-feature app-action test, but actual IndexedDB, browser display, service-worker navigation and update behavior remained unverified. Avoid another round of isolated hand-operated pages: the local browser runner executes their actual generated QA harnesses and a new staged-PWA scenario together. It reports each case independently, even following a failure. It never uses the owner's browser profile, deployed URL or actual closet.

## Run on a local development machine

From the root of a current checkout of this private repository, with Node 22+ and Python/Pillow available:

```sh
npm install
python3 -m pip install -r requirements.txt
npx playwright install chromium
npm run test:browser
```

Optional secondary engine, not actual iOS Safari:

```sh
npx playwright install webkit
npm run test:browser -- --webkit
```

The script builds the current bundle, starts an ephemeral 127.0.0.1-only HTTP server and opens a fresh browser instance with separate disposable contexts. The UI harnesses use 390×844 CSS pixel synthetic app frames. No existing personal records, file-picker photos, credentials, deployment or paid backend are used. Contexts and server close after the run. Test reports are saved locally to `app/qa/local/browser-chromium.json` or `browser-webkit.json` (gitignored). Share only the synthetic report if needed.

Exit 0 = every scenario passed (except explicit `--preflight`, which is only fixture/executable validation). Exit 1 = one or more actual scenarios failed. Exit 2 = setup/execution blocker; scenarios not executed remain `not-run` in the report. A missing pass sentinel, page exception, timeout or FAIL message is not a pass. Do not mark a browser gate complete based on the infrastructure self-test.

## Scenario inventory

| ID | Browser assertions |
|---|---|
| foundation | Actual fresh IndexedDB, close/reopen, original bytes, conflicting revisions, immutable history, backup validation, no silent missing-record reset |
| intake | Synthetic uploads, quick add/edit, original bytes, availability/archive, stale-save draft recovery, example isolation, viewport |
| catalog | Actual legacy schema-1 database upgrade on first write, shoe-model metadata, reference-only mapping, history and search |
| construction | Actual schema-2 fixture, base/outer/midlayer and accessories, tuck, belt/waistband hard constraint, lock, clear/undo, persistence/reuse, typed rule provenance |
| matcher | Owned-only shoe/occasion styling, alternate/unavailable/lock conflicts, no-match, rule explanation and manual outfit |
| shop | Empty/sufficient/incomplete closet, hypothetical recommended targets, comparison, found-piece check and no inventory write |
| looks | Saved/worn photos and reuse, history, backup, restore, restart and conflict checks |
| mannequin | Six explicitly mapped original assets, native composed swaps, historical illustration and missing-mapping fallback |
| art-offline | Actual CacheStorage and Web Locks with generated synthetic PNGs, verified reads/repair/removal; network refusal simulated in this individual harness |
| pwa | Actual browser worker installation, cold offline launch, offline saved/worn writes/restart, corrupt static icon repair, corrupt offline shell reconnect/online recovery, staged new QA worker waits until all old controlled pages close, new build activates and history stays intact |

The PWA scenario uses the exact generated QA shell and digest map and a second intentionally versioned **QA-only** shell, with a synthetic meta marker and updated hashes. Do not publish either fixture. The worker's staged update logic is exercised; it is not a test of the private production host's transport or actual iOS installation. The timed offline sequence relies on Playwright's simulated network-offline browser context, not physical airplane mode. Other QA scenarios use programmatic UI clicks/synthetic images, not native camera, photo picker or assistive technology.

## Infrastructure evidence in this increment

- `npm test` passed after adding the runner self-test. Existing design, pilot, app, construction, matching, shopping, art and integrity tests continue to pass. No production app source, design, art, schema, user data, active release or recommendation logic changed.
- New `node app/browser-runner-test.cjs` passed. Tested exact loopback routes and allowed query forms, denial of release/repository/backup and arbitrary asset paths, original and staged fixture bytes/digests, synthetic art bytes, response types and all nine harness completion markers. The test uses real HTTP but no browser.
- Both Chromium and WebKit browser preflights were attempted. The Playwright package is installed in this development environment but neither required browser executable is present. The preflights correctly exited 2; **0/10 actual browser scenarios ran**. No browser pass or fail is inferred. Actual runner orchestration (browser-specific selectors, waits, cold offline behavior and staged activation) remains unverified and may reveal harness or application defects on first execution.
- The earlier cloud-browser local navigation was refused (docs/42); no public hosting, security bypass or new deployment attempted to compensate.

## Optional local browser executable

If the official Playwright download is unavailable, use an explicitly installed, trusted Chromium binary with `node app/browser-runner.cjs --chromium-executable=/absolute/path` after `npm run build:app`. The report identifies the explicit override and actual version; it does not count as the Playwright-managed browser, WebKit or Safari. No override is used in CI. Only synthetic JSON reports may be retained, never private photos/data or application bundles. The exact Dec 19 local Chromium 152 result is [recorded here](../app/qa/evidence/2026-12-19-chromium152.json).

## Release gate after real browser run

1. Run Chromium on a machine with the supported browser installed; fix any test or app failures and rerun the affected and full suites. WebKit is supplemental evidence when available; it does not substitute for iPhone Safari.
2. Only after the current app browser suite is green, prepare a private stable-origin release candidate using just `app/dist/release` (never `app/dist` or QA directories); verify audience, TLS and served content, exact build version, previous working release/rollback, and preserve/export existing personal data.
3. Execute Safari and installed-home-screen owner trial: 5–10 actual garments, native photo selection and actionable unsupported format handling, shoes-first outfit, alternate and lock, tuck and belt, real worn photo, save/reopen, justified shopping target, private backup export and safe restore, actual airplane-mode reopen and write, larger text / reduced motion / VoiceOver. Record observed behavior and corrections. Do not accept or deploy unrelated unapproved artwork.
4. The art lead continues docs/41; only approved exact versioned cases enter app integration. Do not block core verification on all 84 designs. Recoloring follows base fit/contacts acceptance; end-to-end gate reruns after new art.

This checkpoint is a readiness tool, not a pass of Gates A–H. It removes repetitive manual browser QA setup; an installed browser and actual target-device validation are still the remaining prerequisites.

## First owner desktop run (subsequent evidence)

See [docs/44](44-first-browser-run-and-harness-corrections.md): 8/10 complete scenarios passed; catalog and PWA harness corrections committed. Apple Silicon architecture mismatch was worked around by using `arch -arm64 .venv/bin/python3 app/build.py` before launching Node directly. Use `node app/browser-runner.cjs --only=catalog,pwa` for focused validation (separate focused report), then run the full suite. Historical preflight statements above describe the original development environment only.

## Second owner run and application correction

[docs/45](45-feedback-layout-and-pwa-transport.md) supersedes the targeted-rerun instruction above: catalog passed, PWA exposed a genuine overlapping feedback defect after controlled restart. The corrected app and test preserve Undo while leaving Wear reachable. Simulated offline now combines context offline with a QA-only origin outage, explicit uncached network probes and worker-served cold navigation. Run only PWA first, then the entire suite on the same new build. Nine of ten scenarios passed across prior runs; current-build browser gate remains open.

## Third owner run

[docs/46](46-browser-offline-repair-race.md): real browser verified offline origin refusal, Save/Wear normal click with feedback visible, offline history reopened, and reconnection. Corrupt-icon readiness timed out. New deterministic PWA client test reproduced a status/repair race; serialized fix and worker diagnostics passed source tests. Focused PWA and full current-build suite still required; later recovery/update cases not run in owner evidence.

## Full current browser gate — PASS

[docs/47](47-browser-gate-pass-and-private-release-candidate.md) supersedes the rerun blocker: owner Mac source `665496c`, focused PWA and all ten current named scenarios pass. All eleven PWA checkpoints pass. The next gate is safe private promotion and actual iPhone validation, not further routine desktop reruns. Expanded artwork and owner utility remain distinct.
