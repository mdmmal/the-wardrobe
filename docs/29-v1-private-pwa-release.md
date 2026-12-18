# V1 private PWA release — December 18, 2026

**Verdict: browser-tested release candidate deployed privately. Owner iPhone acceptance pending.** Not a new design or a claim that the matcher is a professional stylist.

## Release and decisions

- Owner-only production URL: https://the-wardrobe-v1.leantrout6.chatgpt.site. Separate from the ephemeral Design 03 review site and the historical pilot. Site publication reported succeeded. The production URL returned a ChatGPT sign-in gate in the cloud browser; authenticated production runtime is not tested. The Site access policy before publication was custom with only the owner, zero groups and zero external visitors. Do not widen this audience.
- Build version `18a78998ec1dde7e323d` (QA version `9853b91c33c5a9d19efb`). Build from repository root with `npm run build:app`. Publish only the seven generated files under `app/dist/release`: index.html, app-shell.txt, manifest.webmanifest, sw.js, icon-180.png, icon-192.png and icon-512.png. The five legacy QA controls and dedicated PWA QA scope are *not* deployment assets.
- Keep Design 03 styling and four destinations. Added a restrained cobalt W home-screen icon, minimum 44px on selected smaller action controls, and the Settings offline readiness indicator. Existing reduced-motion and safe-area rules remain.
- A versioned worker verifies the six offline assets against build-derived SHA-256 digests (the hosted HTML may be transformed in transit, so fetch identical application bytes as app-shell.txt and reconstruct an HTML response). Cache only exact scoped static shell resources. Never cache private wardrobe data, external requests, authenticated routes or query-bearing arbitrary pages. Avoid forced reload; report waiting updates and allow a normal close/reopen. Repair missing assets if connectivity permits.
- Data remains in the V1 local IndexedDB database; no network sync, paid runtime service, live retailer scans or uploaded actual clothing. A new origin starts with a fresh closet; use explicit backup/restore to move data. Browser and installed web app may have separate storage: add real clothes in the installed app only after verification. Offline access is not a promise of durable storage.

## Actual verification

- `npm test`: all existing Node and new PWA tests passed, including exact release set, manifest/icon properties, deterministic digest and scope checks, tampered install, staged update, old-cache cleanup, offline navigation, rejection of external/auth/query/data cache paths, eviction and repair.
- Isolated Chromium managed preview: seeded synthetic owned tee, jeans and runners into `wardrobe-v1-pwa-qa`; Settings reported Ready for offline use on this browser. Initial integrity install rejected host-mutated HTML; fixed via exact-byte text shell and reran successfully.
- Stopped preview server and closed QA tab. Opened a fresh QA app tab at same scope: loaded rule-checked owned suggestion and original synthetic garment photos from its local data. Saved look and marked worn while server was stopped. Closed and opened a second fresh tab with server still stopped; both Saved and Worn collections contained the outfit. No owner data involved. This verifies offline cold navigation and IndexedDB writes in Chromium, not an iPhone airplane-mode test.
- Production deployment status succeeded, access gate visibly requested sign-in. No authenticated live production worker install, iOS standalone lifecycle, native picker/Files, device certificate trust, quota stress, real closet styling quality or in-store usefulness has been verified. Prior iPhone SSL warning is not assumed resolved. Never bypass certificate warnings.

## Owner acceptance (about 10 minutes)
1. Open the private production link directly in Safari (not an HTML attachment or embedded viewer). Sign in to the same ChatGPT account if prompted. Stop and report any certificate warning; don't disable trust checks.
2. Add to Home Screen with Open as Web App enabled. Launch while connected. Go to Settings → Offline access and wait for readiness. If it is unavailable, report the exact status and do not assume install/offline support.
3. Use My closet. Begin with 2–3 shirts, 2 bottoms, 2 pairs of shoes, optionally a layer (real JPEG/PNG/WebP photos, under 8 MiB and 36 MP each; HEIC unsupported). Keep original photos independently. Tag category, color, cut and applicable occasions so the limited owned matcher has usable evidence. No need to catalog everything.
4. Pick an everyday outfit, start from a specific shoe, try another, swap one piece, save one look, mark it worn and optionally attach a real worn photo. Check the shopping screen for a legitimate target or honest no-match. Do not expect a mannequin for every outfit.
5. Export a backup from Settings and save it to a private Files location. Backups contain photos and are not encrypted; do not upload to GitHub. Keep originals.
6. Close the home-screen app, enable airplane mode, and relaunch. Check closet/looks; try a local styling action. Re-enable connectivity. If something fails, record exact action and screen, iPhone app/browser context and whether backup succeeded. Before adding the rest of the wardrobe, verify repeat launch and persistence.

## Next gate

Actual owner trial, then correct observed defects only. No new renderer families, automation, retailer integration, backend or broad redesign before evidence. A passing browser harness confirms implementation mechanics; it does not establish recommendation taste, iOS reliability, or persistent storage under OS eviction.
