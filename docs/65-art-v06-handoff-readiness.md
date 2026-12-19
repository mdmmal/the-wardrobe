# Gate D — independent v0.6 artwork handoff readiness

December 19, 2026 · Application lead · main (base 8bedfcf). Read-only art audit; source adapter corrections only. No art import, merge, owner approval or private release.

## Findings and corrections

Reviewed pinned independent [art checkpoint b9971eab](https://github.com/mdmmal/the-wardrobe/tree/b9971eab16dd079289d3e738f19f732c716f8e3f/prototype/mannequin-integration), its progress, tops and colorway plan. Art reports 57/84 internally reviewed references, two diagnostic preparations (T07, T14) and 25 reference-only; 65 registered assets including the six originals. This is art coverage, not app completion. The pinned v0.6 manifest (Git blob `8d85c4038bfc554407fa7d88b748da5b93110af0`, SHA-256 `dc4c0c8ba75f474cef9308f8d9a112291a9c72fe0853269456f8f6f2ba5b900b`, 665915 bytes) declares 169 parts and 335 exact cases: 191 reviewed, 136 candidate, eight legacy-candidate.

The previous app validator actually **failed** on `top-t02-b09-f09-full_tuck`: literal underscore was prohibited by the generic asset slug. Browser loader separately rejected this same key. Raw coverage now also uses `prepared-candidate` for diagnostic art. Fixes:
- Preserve art's exact existing case IDs, narrowly allow a terminal `-full_tuck` only for full tuck presentation. No renaming, arbitrary punctuation, path relaxation, or asset/part ID change. Share case lookup with browser loader.
- Accept diagnostic coverage only when its registered asset stays candidate; reviewed coverage requires reviewed artwork and reference-only cannot masquerade as registered. Import selection explicitly rejects non-reviewed registered art even in a reviewed-labelled case, before reading PNGs. QA channel still cannot enter production.
- Regression tests cover exact resolution and real browser-client read gate (mocked offline reader), unsafe/unknown identifiers refusing before read, presentation consistency, diagnostic exclusion, and original v0.3 test suite.

All 153 prior v0.5 part records, 311 prior exact case records and 59 prior asset identities/part lists were unchanged, with no changes to prior asset part lists; immutable 992×1585 pose retained. Compared to the exact prior manifest (source commit 5b2a196ca271356bfd7d98258812c131156a1268, Git blob 833ef34fb20ae347375dc5fb0517ac8ca55a3694). This is metadata comparison, not every historical PNG or composition.

## Independent selected mechanical evidence

All 17 newly reviewed cases (including seven full tucks, ten untucked) use 30 unique PNG parts. Fetched those parts and independent renderer from pinned source, verified Git blob hashes and manifest SHA-256, independently verified dimensions/alpha/path ownership via importer, reused the unchanged archived master. 7,317,688 bytes in in-memory QA subset; QA pack `c97a2765d223e00e99f336d604a944ec7d9cb267acaa46403e6f60a8f37e0a97`. App native Canvas and separately pinned art renderer match **every RGBA byte**. All 17 also pass the real catalog/reference art-link selection, exact synthetic owned-outfit resolution and runtime key lookup; missing confirmation or changed primary color refuses. Renderer Git blob `8e4ae48db45e2cb21ae620ba71e40c0801b72b7b`. Production registry rejects QA pack. Seven newly added candidate recipes excluded. No production asset files written.

| Exact case | Native RGBA SHA-256 |
|---|---|
| top-t02-b01-f05-untucked | 8068789e1ec06520a68265529112151dab51bef1ea38bfdd9c518811c4842149 |
| top-t02-b02-f01-untucked | 34fabbca81f4c0dfebcfb847a7db9694798534cbd0030687d3c6c60c8f4a24ce |
| top-t02-b09-f05-untucked | 1f1851b1c459cb60bd75fe183996018fdf0ad0da5318572fcac399ebcf44c08f |
| top-t02-b09-f09-full_tuck | 59b28d866933bf135f7cbf2fa60b1d4e9c6ec61a1c279332de7b2b6db0b71293 |
| top-t02-b16-f05-untucked | c839534fda2eb4d7da6930042732122e41879d6f73741ca39ea205dc05743d0c |
| top-t09-b01-f05-untucked | 3ff45b1d78d7dd2d8f0e3f95785f2112607a16b6b603dc54d0b583d830367892 |
| top-t09-b09-f05-untucked | 19219a6ce176379a0fcdbadcf97b4eff3d491f8cccff0446da92b21a5a1f1b78 |
| top-t09-b09-f09-full_tuck | 7a63101e2924dc8350a7acaca24d8b886f113a04f1ffb389c8bc07d7b55a1754 |
| top-t09-b10-f09-full_tuck | b5d821eb379b1ea81e7076186a226417409a9fff3792d0be4ef94b8621a747f7 |
| top-t12-b01-f05-untucked | e72992ea1c6f1f1f3c5874bb5f48291c2f73f1c8b3fc134fcd656e31fe68c715 |
| top-t12-b09-f05-untucked | d6e443509a7931cb38036aa278e128b6dd24fde8afb2834c983eec003d4fe8fa |
| top-t12-b09-f09-full_tuck | d35a601712e5b6508dfa501bf4414e85283479841f971528abb17c0dcc8104d3 |
| top-t12-b10-f09-full_tuck | b03ee81b2e503b7ad7ed076e7b803f1d38cd2dbd385a1e37638d5037b21df7c8 |
| top-t13-b01-f05-untucked | c6a800e5da93090cf42a305cca2514332d8fa69e7e196dad003bfd7d0a1ff326 |
| top-t13-b09-f05-untucked | ee92547dd6bda3c58c3ab202e9e28af67026c6d9251ef02e639141b7a9f0dbba |
| top-t13-b09-f09-full_tuck | 349fa26e4eb35c9c3dc5f39a6b27780f032894547d2441d4707e5dd60773d9b4 |
| top-t13-b10-f09-full_tuck | 1876c602ccd6ae0a88db63f453fb81e336cf61c4f29f2baf7a5fee39189bcca9 |

To reproduce using a trusted pinned checkout (including sibling outfit-v09 master), plus the independently verified v0.5 manifest:
```sh
NODE_PATH="$PWD/node_modules${NODE_PATH:+:$NODE_PATH}" node app/art-handoff-audit.cjs "$ART" b9971eab16dd079289d3e738f19f732c716f8e3f "$PRIOR_MANIFEST" \
  top-t02-b01-f05-untucked \
  top-t02-b02-f01-untucked \
  top-t02-b09-f05-untucked \
  top-t02-b09-f09-full_tuck \
  top-t02-b16-f05-untucked \
  top-t09-b01-f05-untucked \
  top-t09-b09-f05-untucked \
  top-t09-b09-f09-full_tuck \
  top-t09-b10-f09-full_tuck \
  top-t12-b01-f05-untucked \
  top-t12-b09-f05-untucked \
  top-t12-b09-f09-full_tuck \
  top-t12-b10-f09-full_tuck \
  top-t13-b01-f05-untucked \
  top-t13-b09-f05-untucked \
  top-t13-b09-f09-full_tuck \
  top-t13-b10-f09-full_tuck
npm test
node app/browser-runner.cjs
```

## Test and acceptance status

- Full final `npm test`: EXIT 0 (all source suites, synthetic integration/action paths, old art, QA, PWA and storage included).
- Current Chromium runner EXIT 2, 0/10 NOT RUN: executable absent, source build `37c0d3ced27023587b0c`. No actual current browser, device, offline expanded composition, app screenshot, visual contact/fit or owner acceptance claim.
- The remaining 139 distinct v0.6 part files and 318 other case compositions were not independently reproduced **at this checkpoint**; prior app audits retain their narrower evidence. Exact pixel agreement tests implementation fidelity to independent renderer, not visual quality or actual fit.
- Zero owner-approved new cases. Separate art source, original six, immutable mannequin, original photographs, local IndexedDB, outfit/worn history, approved UI and live private Site v3 unchanged. Neither assets nor new features deployed.

## Verdict and next assignment

Mechanically compatible for all newly internally reviewed cases after corrections; Gate D remains open pending owner-approved exact-case ledger, native browser/offline/history checks and iPhone visual acceptance. Art lead finishes 27 unresolved references (2 diagnostic + 25 reference-only), further contact validation, then mandatory 90-target material/colorway plan (reported 0/90 validated). Gate G: only review a real versioned region/mask proof when art branch supplies one; no speculative palette editor/global recolor or fabricated region support. Independently continue current native desktop QA when executable available and fix demonstrable issues in release inputs, privacy, storage, and app workflow. Owner garments/iPhone/visual/style/shop acceptance deferred—not waived. No repeated authorization for routine scope; no request for owner to test now.
