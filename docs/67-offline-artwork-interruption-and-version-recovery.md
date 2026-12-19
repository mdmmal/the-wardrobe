# Gate D/H — offline artwork interruption and version recovery
December 19, 2026 · Application main base d5803d22324031b98edb3cc49db5de03ca5d49d4. Independent art remains b9971eab16dd079289d3e738f19f732c716f8e3f. No production art approval/import, merge, release or owner data access.

## Actual defect and source correction
An over-limit declared response was rejected by the byte-bound check but its unread body was not cancelled. The added regression observed zero cancellations where one was required (EXIT 1 before fix). Also, the streaming byte-cap branch awaited `reader.cancel()`; an underlying stream or tee branch can leave cancellation pending indefinitely, delaying the rejection. Both are real resource/recovery risks, not evidence of an actual iPhone crash. The corrected loader:
- Requests best-effort body cancellation for invalid status, redirect, declared size and unexpected URL.
- On streaming overrun/error, cancels the reader without waiting for producer cancellation to finish, releases the lock and propagates the actual error. Errors in cancellation cannot obscure the rejection.
- Aborts the request controller on failed network validation or transport. The existing timeout, same-origin immutable allowlist, 6 MiB per-file and 32 MiB per-pack limits, byte/dimension/SHA-256 verification and opt-in persistence are unchanged.
- Synthetic tests assert rejected header/status/URL cancellation, failed request abort and rejection even with a permanently pending cancel promise. Real Cache Storage/Web Locks browser harness extended with header cancellation, interrupted stream and exact missing-only resume (not executed here).

## Pinned real artwork evidence, simulated transport/storage
Compiled only temporary **QA-channel** copies from independently pinned manifests and files. Current subset is identical to docs/65: art-pack-0.6.0 commit b9971eab16dd079289d3e738f19f732c716f8e3f, manifest SHA-256 dc4c0c8ba75f474cef9308f8d9a112291a9c72fe0853269456f8f6f2ba5b900b, QA pack c97a2765d223e00e99f336d604a944ec7d9cb267acaa46403e6f60a8f37e0a97. Earlier art-pack-0.5.0 commit 5b2a196ca271356bfd7d98258812c131156a1268, manifest SHA-256 03c2d6c0d18ae4276e6860b70ae04245ae3ad039ab8cad717bdf1523e06123e3, QA pack 59b7e1dfc2a08d5fde53e908cea1bafca4b55219e55c7eacac394346233429e4, one reviewed exact case bottom-b09-f09-tuck-linen. Two older missing parts obtained from its exact commit; Git blob and pinned manifest hashes verified. Four other older parts and master reused byte-identically, matching prior manifest hashes. No unreviewed recipes selected, no owner approval ledgers.

| Measurement | Actual observed in Node simulated Cache API/transport |
|---|---|
| Current version | 31 verified PNG files incl. master; 7,317,688 bytes; 17 cases |
| Prior version | 7 verified PNG files incl. master; 1,995,399 bytes; 1 case |
| Both versioned cache sets | 38 file entries, 9,313,087 bytes (shared bytes deliberately separately versioned) |
| Mid-file stream interruption | 11/31 fully verified files retained; partial file never written |
| Resume in fresh manager | Exactly 20 missing requests, all 31 verified |
| Corrupt full-size same-header PNG plus distinct evicted file | Incomplete readiness; both offline reads refused |
| Quota failure during second repair | First repair retained; 30/31 verified; next resume requested only final file |
| Fresh offline manager after repair | All exact original PNG bytes across both versions, zero network requests |
| Native RGBA replay | 18/18 exact source-byte compositions; all 18 RGBA hashes independently compared with prior source-renderer evidence in docs/58 and docs/65, exact matches |
| Historical synthetic snapshot | Exact old pack/key and original photo bytes survive backup roundtrip; prior mapping resolves when included; mixed-version and missing historical registry refuse rather than silently upgrade |
| Retention/removal | Old bytes remain separate when only latest metadata present; absent old pack cannot be used, explicit old-cache removal leaves current and unrelated shell/scope caches intact |

Actual artwork bytes and native Canvas are real; Cache Storage, lock coordination, network interruption and quota fault are simulated in Node. New manager models re-open, not physical browser restart or OS eviction. No claim of current browser CacheStorage, phone memory, visual fit or real-device offline acceptance. Production registry rejects both QA packs. Original six, current local IndexedDB, original photos, UI/Style/Shop/history and private Site v3 unchanged.

## Reproduce
Trusted pinned art checkouts must contain exact manifests and required PNGs plus sibling outfit-v09 master. Never use owner data or create an approval ledger. From repo root, with both source directories verified to their exact commits:
```sh
QA_TMP=$(mktemp -d)
node - "$ART_NEW" "$ART_OLD" "$QA_TMP" <<'JS'
const I=require('./app/import-art-pack.cjs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const [newRoot,oldRoot,output]=process.argv.slice(2);
 const n=I.readSource(newRoot),o=I.readSource(oldRoot);
 assert.equal(n.manifestSha256,'dc4c0c8ba75f474cef9308f8d9a112291a9c72fe0853269456f8f6f2ba5b900b');
 assert.equal(o.manifestSha256,'03c2d6c0d18ae4276e6860b70ae04245ae3ad039ab8cad717bdf1523e06123e3');
 const newCases=Object.keys(n.normalized.cases).filter(k=>!o.normalized.cases[k]&&n.normalized.cases[k].status==='reviewed');
 I.writePack(await I.compile(newRoot,{sourceCommit:'b9971eab16dd079289d3e738f19f732c716f8e3f',caseIds:newCases,qa:true}),path.join(output,'new'));
 I.writePack(await I.compile(oldRoot,{sourceCommit:'5b2a196ca271356bfd7d98258812c131156a1268',caseIds:['bottom-b09-f09-tuck-linen'],qa:true}),path.join(output,'old'));
})().catch(e=>{console.error(e);process.exitCode=1});
JS
node app/art-offline-test.cjs "$QA_TMP/new" "$QA_TMP/old"
npm test
node app/browser-runner.cjs
```
Only the temporary QA folder is disposable; do not deploy the contents or commit PNGs, credentials, wardrobe data or approval documents.

## Current status and next assignment
Full final npm test EXIT 0, all source suites. Native Chromium runner EXIT 2, all ten NOT RUN (executable absent), QA build f88e68c8a456d3d2bc70. Actual browser, iPhone, offline storage/quota, owner utility and real garment visual acceptance remain deferred/not waived. Gate D/H still open. Next: bounded independent consolidated-order planner verification against independent arithmetic/enumeration and actionable edge cases, plus actual current native browser gate when available. Review the separate art team's versioned material/colorway evidence only when supplied; no speculative recolor UI or unapproved art. No automatic release.
