# Gate D — versioned mannequin art import (December 18, 2026)

**Source checkpoint, not release-ready.** App development on main; no art branch changes and no new production publication. Art coverage and styling-rule coverage are different: a supported drawing does not say an outfit is a good recommendation or predict physical fit.

## Source evidence

- Art branch pinned at commit [4adbc923](https://github.com/mdmmal/the-wardrobe/tree/4adbc9239e91950a48a3b65192751ed4d702a4fd/prototype/mannequin-integration), export `art-pack-0.3.0`.
- Exact source manifest SHA-256 `765023fc7a72771bd298948ebc119432868782a08401c813117cb44e4636ba87`; byte-identical metadata fixture in `app/fixtures/art-pack-0.3.0-manifest.json`. Git blob `72f95080801ca3a49eafa958d157c823e65a3aa8`. Fixture not included in runtime release.
- Master pose `pilot-front-a-v3`, 992 × 1585, SHA-256 `1d3609601e89b09620f080538a7c23d2313c6a709f577f74f49078a5033659e9`.
- 29 registered assets (23 references + six legacy), 61 parts; 77 exact case definitions: 51 internally reviewed, 18 candidate, 8 legacy-candidate. All metadata inspected; four exact cases physically downloaded, compiled and recomposed. Not 77 newly approved or even independently rerendered. No owner-approved new case is recorded. Default build has zero expanded packs.

## Actual implementation

- `app/art-pack.js` is the shared exact-case compiler/validator/resolver/compositor. Validates asset identity, slot/type, native master, asset/version ownership, part path/hash/coordinates/operations, coverage, exact asset sets and explicit tuck state. No generic contact heuristics. Unknown/missing/multiple packs, wrong/changed versions, untucked vs tucked mismatch, extra or missing garments refuse art. Legacy eight states continue through their existing renderer first.
- `app/import-art-pack.cjs` is build-time only. Verifies PNG hash/dimensions/format, visibility/alpha, scoped mask paths, byte limits and immutable pack content digest. A fully opaque tight rectangular destination-out mask is permitted; visible source-over parts still require alpha. Only reviewed cases and reviewed nonlegacy assets can be compiled, and only their required parts. Compiled pack includes exact source commit, export version, manifest hash and approval-ledger digest. QA channel cannot be used by release build. Store owner's real documented approval ledger in the compiled source directory; verify it on build; never ship it to the browser. This is a local build trust boundary, not a digital signature or proof of owner identity.
- Schema 3 remains the single unpublished extension schema. Optional `artLink` stores pack ID, asset ID/version, pose ID, reference ID and confirmed base color. It is independent of original photo and owned inventory. Requires separately selected reference, same base primary color and exact recorded model string for named shoes. User must visually confirm full silhouette/material/color scheme; color-only, named-model-only and reference-only never assign the link. New equivalent can be removed separately. Changing photo, type, cut, color, model or other identity details requires reconfirmation. Backup, edits and immutable snapshots retain valid historical mapping metadata when a pack is absent. Missing old packs render Layout rather than silently upgrade.
- `app/art-pack-client.js` loads required static PNGs from the exact immutable pack path only, on demand over secure context (HTTPS or localhost), checks SHA-256 prior to decoding, checks dimensions, sequentially decodes and independently composites native ordered parts/masks. Up to four pending frames/four cached display images; stale disconnected queued views skipped, stale completed results cannot overwrite current DOM. Temporary URLs revoked and canvases resized after composition. Failure states preserve Layout and actual photos. Active network work is not canceled on each swap; a stale in-flight composition may finish. Queue overflow/network failures require reopen/reselect to retry.
- `app/build.py` default includes zero extra packs. Explicit opt-in for up to three immutable compiled owner-approved packs using `WARDROBE_ART_PACKS` (path-separated directories). Each pack limited to 32 MiB, each file to 6 MiB. Compiled metadata is embedded; verified static PNGs are copied separately, not encoded into shell or whole-outfit fallbacks. The default app remains offline-first. Expanded pack offline download/repair and durable readiness are **not implemented**; online-only lazy load for new art. No wardrobe data is added to static cache. Production publish stays gated.

## Mechanical evidence

Ran actual independent art renderer `render.cjs` from pinned checkout and compared each native RGBA pixel to the app adapter, 24 distinct PNG parts plus master, 2,598,494 source bytes:

| Case | Native comparison |
|---|---|
| s07-belt-f09-black-penny | Exact RGBA equality |
| s07-belt-f05-af1-white | Exact RGBA equality |
| s02-tie-vneck-f09-black-penny | Exact RGBA equality |
| s08-socks-black-belt-f09-black-penny | Exact RGBA equality |

This establishes operation fidelity for selected loafer/sneaker, tuck/belt, collar/tie/knit and sock cases, not visual approval or universal geometry. Remaining 37 part files were not fetched or independently decoded. Original eight regression cases stay on their original path, full npm suite passes. New tests cover manifest corruption, invalid ownership, operation/path/version/pose, QA quarantine, explicit model/color and no auto-mapping, exact owned swaps/tuck refusal, sample refusal, immutable metadata/backup, and missing-pack historical fallback. QA fixture only injected into disposable Node VM, not production. Actual Chromium binary is missing (`/usr/bin/chromium` wrapper cannot find `/usr/lib/chromium/chromium`). Actual browser integration and iPhone verification not run.

## Reproduce (art checkout or authorized copy)

```sh
npm test
ART=/path/to/art-checkout/prototype/mannequin-integration
node app/import-art-pack.cjs audit "$ART"
node app/art-pack-native-qa.cjs "$ART"
```

For real approved subsets **only after the owner has accepted the specific exact cases**: create a local JSON ledger `format: wardrobe-owner-art-approval-v1`, exact `sourceCommit`, `manifestSha256`, `exportVersion`, a real nonempty `ownerAcceptance` evidence reference, and `approvedCases` array of accepted case IDs. Do not infer approval from internal reviews or this document.

```sh
node app/import-art-pack.cjs compile "$ART" EXACT_COMMIT /private/approval.json /private/compiled-pack
node app/import-art-pack.cjs verify-compiled /private/compiled-pack
WARDROBE_ART_PACKS=/private/compiled-pack npm run build:app
```

No approval ledger has been created for actual art in this checkpoint. The full compiled bundle is not in main. Preserve both art and app histories separately.

## Remaining critical gates

1. Art lead finishes footwear/contact-family validation; continue remaining 61 reference designs. Recoloring after fit and base mapping.
2. Test new imported art and failure/retry/history behavior in actual browser (including secure HTTP context, real PNG integrity, swapping, memory, layout and accessibility). Establish owner visual acceptance for specific cases and device.
3. Implement per-pack offline readiness/repair and safe version retention. Measure limits on target iPhone. Only then promote approved pack for private production. Legacy release remains unchanged.
4. Continue application-side recommendation and Shop quality independently; never expand rule coverage merely because new artwork exists.
