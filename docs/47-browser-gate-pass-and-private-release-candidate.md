# Browser gate PASS — private release candidate and owner iPhone trial

**December 19, 2026 (Central time).** The application lead's current desktop browser gate is complete. The target-device, private release, real-wardrobe utility and expanded mannequin acceptance gates remain open.

## Actual owner evidence

Owner supplied the terminal transcript after fast-forwarding main from `205638e` to `665496c56d46ac51e45041bbbad4f6a8210bc519`. Same Playwright Chromium installation on Apple Silicon Mac; synthetic isolated loopback QA only. Mac generated release build `6ee9f048c0d735b4a04f` and QA build `ba0bfa2cc208c4079f5e`. All eight legacy prepared compositions passed; max channel error 2–3, zero pixels above error threshold 12.

| Current complete named scenario | Result |
|---|---|
| Foundation | PASS |
| Intake | PASS |
| Catalog | PASS |
| Construction | PASS |
| Matcher | PASS |
| Shop | PASS |
| Looks | PASS |
| Mannequin (legacy six and eight cases) | PASS |
| Offline artwork (synthetic PNGs) | PASS |
| PWA | PASS |

The focused PWA rerun and the subsequent full browser run both passed all eleven reported checkpoints:

1. Secure loopback installation, worker control and synthetic closet.
2. Worker-served cold launch under unreachable-origin transport, three persisted garments.
3. Offline Save and Wear, persistent Undo does not block Wear.
4. Offline history survives page restart.
5. Reconnect, uncached origin HTTP 200.
6. Damaged cached icon detected and restored to exact bytes.
7. Damaged offline shell refuses execution with explicit reconnect state.
8. Online exact shell recovery preserves history.
9. Waiting worker leaves controlled old clients on old shell.
10. New verified worker activates after all old clients close, preserves closet and history.
11. Previous scoped shell cache removed only after activation.

Uncached transport probes: online HTTP 200, offline fetch rejected with TypeError and navigator.onLine=false, online HTTP 200, offline rejected again, online recovered. Evidence paths on owner's machine: `app/qa/local/browser-chromium-focused.json`, `app/qa/local/browser-chromium.json`; both local ignored files. The owner provided the terminal output, not the raw JSON, so this report does not claim independently rerunning the desktop browser here. `npm test` had passed at the same application source revision (docs/46). Documentation-only changes after testing do not change the generated app.

## Prepared candidate (saved, NOT published)

- Same tested source revision from main; generated independently on development host. Local release build `41741e1e150cfb7ebd54`, QA build `9d4461c6da37a54cb986`. The platform-specific PNG/encoding output yields different build IDs; production artifact is not the exact Mac QA build. Verified all stored worker digests, exact index/app-shell equality, production database identity, exact seven-file allowlist, 12,825,605 static bytes and no QA controls/approved expanded art packages/owner wardrobe records/photos/backups. Existing six legacy illustrations remain. Release index SHA-256 `7073392ebb5475bcd8a0f7bbe9197eb3548eab8a3be9801ef5d15663464f4b49`.
- Existing Site project `appgprj_6b254c5558388191923b6b77b2415a2a`; stable URL https://the-wardrobe-v1.leantrout6.chatgpt.site. Current policy confirmed custom, only owner, no external visitors, no groups/editors. No access/publication change made.
- Previous live Site version **2**, saved ID `appgprj_6b254c5558388191923b6b77b2415a2a~appgver_653baccec4d481919afe175e16db6ab2`, source `3240db205c71a14796d74890453ab7d8392968b5`, deployment succeeded. This is the prior deployable artifact, not a guarantee of safe downgrade after new-schema writes.
- Candidate Site version **3**, saved ID `appgprj_6b254c5558388191923b6b77b2415a2a~appgver_54928c0fc9208191ac975ed71d7b256d`, Site source commit `5cdb465cac2448aaec3548c21b96e6b37831cf2b`, archive content hash `sha256:2e0d1f2d2faf8bd1266dca77d5b062fe75efb1728496cd6c5ef7886a5f97bb8d`, eight files including hosting manifest; deployment_id null. Saved via verified TLS using the executor's supplied trusted CA bundle, not certificate bypass. This is an unpublished version, not a claim of authenticated hosted or Safari execution.

## Owner-safe promotion and first iPhone trial

Before upgrading the existing private origin: owner confirms actual closet is empty, or exports a private backup through Settings and retains original photos. Do not share backup or photos with us or commit them. Safari and the home-screen installation may have different records; check both if the owner has used both. No instruction to delete data, unregister workers, reset site storage, bypass TLS, or publicly share the site.

After that confirmation: check current owner-only policy, publish the already-saved version 3 to the same Site, verify terminal success and keep version 2 available for rollback review. Close all old Wardrobe windows normally and reopen online; no forced reload or data wipe. If rollback becomes necessary after schema-3 writes, preserve/export current data and validate schema compatibility first; blindly downgrading can make records unreadable in older app. If certificate warning appears, stop and report; do not bypass trust. No new art branch merge.

Use the phone trial in docs/29, updated to the new feature set:
- First launch while connected in direct Safari. Add to Home Screen and open the installed web app; Settings → Offline access. Confirm correct origin and a usable screen before cataloging.
- Add a small actual closet: 2–3 tops, 2 bottoms, 2 pairs of shoes (e.g., actual Jordan 1s, CDG high tops or loafers if owned) and optional layer/accessory. Identify original-photo intake, color/cut/model, optional reference, explicit mapped/unmapped state. JPEG/PNG/WebP under 8 MiB and 36 MP; HEIC fallback message. Never fabricate an equivalent.
- Shoes-first Style: swap and lock, set tuck where applicable, optional belt/layer, save then mark worn; attach a worn photo if desired. Verify history and no-match fallback, Shop's hypothetical target vs owned originals.
- Export private backup to Files; retain it. Close then enable airplane mode and check installed app cold restart; try another local save and verify persistence, reconnect. Note any failures and useful/poor styling decisions. Do not test restore by overwriting a meaningful closet without an intact verified backup and explicit intent.
- Device checks for small/large text, reduced motion, VoiceOver and safe areas; collect owner feedback and correct concrete blockers. Current base app may not illustrate many actual items; art branch continues separately. No release claim until actual owner trial.

This closes the ten-scenario synthetic desktop browser gate only. All current production art expansion, iPhone and genuine personal styling/shopping quality acceptance remain pending.

## Promotion result — December 19, 2026

The owner confirmed no real clothes or saved outfits had been added to the existing app. Reconfirmed custom owner-only policy (one owner, no editors/groups/external visitors) and exact saved version 3. Native private deployment returned **succeeded** at 1:06 AM Central, deployment ID `appgdep_6b262d031d288191b50b156bc8f1ba1a`, version 3, same URL https://the-wardrobe-v1.leantrout6.chatgpt.site. No audience or origin changes, no app-data deletion/reset, no expanded art activation. Previous version 2 remains saved; downgrade after schema-3 writes still requires data compatibility review. This confirms publication only, not authenticated runtime, device TLS trust, worker readiness or iPhone acceptance. Owner now needs to use the three-stage trial below. No further desktop terminal reruns needed unless a code change warrants regression.

1. Through **Safari**, close any old Wardrobe windows, open the private URL and sign in if prompted. Never continue through a certificate warning. Add to Home Screen as web app; open connected, check Settings → Offline access.
2. Add just a few actual pieces first, compare Layout / supported Mannequin, try a shoe-anchored outfit, Save and Wear. Verify original photos and reopen. Export backup privately to Files.
3. Cold launch in airplane mode and check history and local writes, reconnect. Report what actually works and any concrete blockers; do not spend time cataloging the entire wardrobe until this passes.

Gate H remains open for device and owner acceptance; art work remains isolated on its own branch.
