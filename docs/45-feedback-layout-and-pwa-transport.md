# Second owner browser run — feedback layout and offline transport

December 18, 2026 (Central time). Owner's focused Chromium rerun on main commit `b94c42443bce6f2e1eb4f162fb594f10c73dfb88`; QA shell `640b52bfa6edd1bfb4b7`. The first run (docs/44) passed eight complete scenarios.

## Actual new evidence

- Catalog: PASS, including the corrected active-edit cut change assertion. Nine of ten scenarios now have an observed passing run across the two owner runs, not nine passes of a single current build.
- PWA: PASS secure loopback worker install/control and synthetic three-item closet; reported PASS close/reopen and persisted three items under Playwright offline simulation.
- PWA: FAIL normal pointer click on Wear after Save. Playwright repeatedly identified the visible `#toast` as intercepting the pointer for 30 seconds. This is a real application interaction defect, not a bad selector.
- At failure the browser reported `navigator.onLine=true` even though the context had been set offline. Control and persistence were observed, but that online hint does not establish network isolation. Offline writes, integrity recovery and staged update checks remain uncompleted.

## Corrective source change

The approved design's floating feedback panel became an in-flow flex row immediately before navigation in the **generated application**, not in historical Design 03. Its text can wrap, its Undo/Dismiss button retains a minimum 44 px height, and its height is bounded with overflow at larger text sizes. Main remains scrollable and the bottom navigation retains its safe-area padding. With navigation hidden, the feedback row adds bottom safe-area spacing. Persistent Undo is not auto-dismissed and no action is force-clicked. Dialog inert behavior remains unchanged. No changes to garment data, style rules, rendering, asset branch or deployed release.

The actual PWA browser test must now confirm the feedback is visible with Undo, its bounds do not overlap the main scroll region or navigation, and a normal Wear click succeeds without first dismissing it; then it checks persisted history after restart.

To strengthen the offline test, Playwright's offline context is combined with a transport fault at the disposable QA loopback origin. While simulated offline, the origin terminates requests without serving bytes, even if a worker can reach loopback. A fetch probe from the out-of-scope setup document must fail; an online probe must receive HTTP 200. Offline cold navigation must come from the service worker. Record network probes, navigator hints and number of blocked requests. This is controlled browser + origin failure simulation, **not** physical iPhone airplane mode.

## Evidence at this checkpoint

- Full `npm test` passed including build integrity, eight legacy prepared compositions, catalog, construction, styling, shop, history, PWA worker simulation and cross-feature action workflow.
- Runner infrastructure tests verified the loopback refuses requests without leaking fresh bytes and recovers, and confirmed feedback placement/style in both generated release and QA shells. These are HTTP/source tests, not actual pointer rendering.
- New generated QA build here: `cff08025d7e965451bd2`; release build here: `1be43b40d1f7198be06d`. Local encoder/platform differences can affect output hashes. The runner verifies the actual generated shell.
- A new Chromium preflight still reports the browser executable unavailable in this development host; no post-fix browser pass is claimed. No deployment.

## Next action

From the owner's existing Mac checkout, no reinstall needed:

```sh
git pull --ff-only
arch -arm64 .venv/bin/python3 app/build.py && node app/browser-runner.cjs --only=pwa
```

If PASS, run `node app/browser-runner.cjs` on the same build for all ten scenarios. If it fails, share the completed steps, exact error and transport checks. The actual browser gate remains open until the current full run passes; private release, on-device owner trial and separate expanded art acceptance remain open.
