# Third owner browser run — offline writes verified; cache repair race

Owner's Mac Chromium focused PWA run, December 18, 2026 Central time, main revision `205638ea536986ae0f5966b49a249da3c126a931`, QA build `4e245454508b5f82c4e0`, release build `c0117edd844d74ca5d86` (not deployed).

## New actual browser evidence

- PASS secure loopback install, service-worker control and three synthetic owned garments.
- PASS cold navigation served by the worker with actual QA origin transport unreachable (uncached probe rejected with TypeError, browser online flag false).
- PASS offline Save and Wear with persistent Undo still visible; no pointer interception. The feedback-layout correction (docs/45) is browser-verified.
- PASS offline history survives page restart; the saved and worn records persist.
- PASS transport returned to reachable (uncached HTTP 200; browser online flag true).
- FAIL after reconnect during the corrupt-icon reload/readiness checkpoint: 60-second wait for verified readiness expired; page reports “Offline cache incomplete. Reopen while connected.” The log alone does not prove whether the damaged asset was repaired successfully but readiness was stale, or a worker fetch/cache write actually failed. The later damaged-shell/online recovery and staged update tests did not execute. The chained full browser run did not execute. Nine of ten complete scenarios still have an observed pass across prior runs, not a complete current-build pass.

## Reproduce and correct the readiness race

The old client increments a sequence counter on every readiness refresh (including pageshow, worker state change and completion of registration.update). A check can find corruption and dispatch repair; a second status exchange can supersede that repair, observe incomplete cache, then suppress its eventual success message. The one-attempt flag prevents another repair and leaves stale incomplete status. Deterministic asynchronous client regression failed against old code (four messages sent when only status then repair should be in flight). It passes after the following source corrections:

- Coalesce lifecycle checks and serialize status/repair requests so a successful verified repair cannot be discarded by a competing status reply. A requested check runs after current exchange; verify the controller and reported build before accepting readiness.
- Reconnect immediately requests refreshed status and resets the bounded repair allowance; independent background update check cannot interrupt a repair. Keep explicit timeout/incomplete feedback and no forced activation/reload.
- Allow a reasonable bounded message time (15 seconds status, 30 seconds repair). Worker re-verifies exact bytes and reports missing/damaged shell filenames and a repair error, rejecting stale-build repair requests. No private closet records/photos or unrelated caches are touched.
- Browser runner labels exact stage and records last readiness and repair replies, pre-existing cache digest status, failed local requests and recent served fixture routes on failure. Explicitly verify the injected corruption before testing repair, and keep original normal pointer, persistence, digest and update checks intact. No success is inferred solely from online state or repair message.

This establishes a real concurrency defect and regression fix; causal attribution for the Mac timeout is provisional until current browser evidence. No longer-running or forced-click test substitutes for recovery. No service worker update policy or storage data model changes; no artwork/asset branch changes or deployment.

## Tests and next gate

Full `npm test` passes, including the new actual client-source async ordering test, worker wrong-build rejection and repair result tests. Development host still lacks a runnable Chromium binary. Actual corrupt-icon recovery, damaged offline shell recovery and staged activation remain pending on the owner's Mac. Run from existing repo and environment:

```sh
git pull --ff-only && arch -arm64 .venv/bin/python3 app/build.py && node app/browser-runner.cjs --only=pwa && node app/browser-runner.cjs
```

The current full suite runs only if focused PWA passes. Actual iPhone Safari and installed home-screen acceptance, future art-package integration and owner aesthetic/utility acceptance remain separate release gates.
