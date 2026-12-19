# Application-side art v0.5 handoff readiness
December 19, 2026 • Gate D • Read-only source audit and selected native mechanical tests, **not** owner art acceptance or runtime promotion.

## Pinned evidence
- Art branch head at review: [5b2a196ca271356bfd7d98258812c131156a1268](https://github.com/mdmmal/the-wardrobe/tree/5b2a196ca271356bfd7d98258812c131156a1268/prototype/mannequin-integration); report and full manifest retrieved from that exact commit, not mutable branch tips. Art report states 53/84 reference cells internally reviewed (all footwear, bottoms and supplement, one top; 31 cells remain). That is art coverage, not whole-product completion.
- Manifest Git blob `833ef34fb20ae347375dc5fb0517ac8ca55a3694`, SHA-256 `03c2d6c0d18ae4276e6860b70ae04245ae3ad039ab8cad717bdf1523e06123e3`, 617725 bytes, export `art-pack-0.5.0`. Existing app validator accepted entire metadata: 59 assets, 153 parts, 174 reviewed/129 candidates/8 legacy-candidate exact cases (311 total), zero owner-approved. This verifies the declared schema/relationships, not all PNGs or all visuals.
- Compared normalized metadata with archived v0.3 source manifest. Master pose/hash/canvas unchanged (pilot-front-a-v3, 992×1585); all 61 old part records and all 77 old exact case records unchanged; all 29 old asset identities/versions retained. Three assets append new parts only: legacy-tee (sheet03 tuck), s10-track (neutral contact), s11-nylon-track (neutral contact and drawcord). No old part deleted, no old case overwritten. This is a comparison against the known v0.3 app baseline, not every intervening art revision.
- Added `app/art-handoff-audit.cjs`, a read-only reusable pinned-source audit. It requires an explicit prior manifest and exact commit, checks additive retention, then optionally verifies exact reviewed cases against the pinned independent source renderer. Deliberately strict: changed historical metadata flags review, rather than silently accepting a redefined identity. It never writes a compiled runtime pack or creates an approval ledger. Fixture regression checks detect altered/missing old parts/cases, pose and asset identity while allowing appended parts.

## Selected independent mechanical QA
Retrieved and Git-hash verified 25 required PNG parts and independent art `render.cjs` from the pinned commit; reused the original archived master with the exact manifest SHA. Each selected part independently passed importer hash, RGBA PNG, dimensions, transparency/operation and path constraints. Compiled an in-memory **QA** channel subset (4,177,668 source bytes; no owner ledger; no production copy), replayed native 992×1585 ordered masks/layers using both app and independent art composition, and compared every RGBA byte. 5/5 exact equality:

| Exact case | Native RGBA SHA-256 |
|---|---|
| bottom-b02-f05-untucked | e60825cb65cc3717e1e23e7d6fe166348a0f65b5bbbfbca549a02aab195e5b58 |
| bottom-b02-f01-untucked | 00999d6d34e45ce601e3bcc86797b3f5d5d66cc0b8d5e83044a7904c68ebad99 |
| bottom-b09-f09-tuck-linen | 5d52b338583da1069e569de2bbb8b8506540678d3d62fe138008d551f131caa4 |
| bottom-b16-f05-untucked | 3d754fe83f03cf0752204296f1b321fc90b87c8b7d7dad5ba6bd359fe98db6e8 |
| contact-f14-shorts | e25a39da77e53cf6395dc18998d04b80bfc87b3f713f9f66cbd82a5126328210 |

QA pack identifier `4bb284e325176a54e027061b266b606e5b6e5fcfbba4160268f1caabbaf1bc9a`; production registry explicitly rejects it. Includes low vs high sneaker on same wide denim, tucked linen/pleated trouser/loafer, tailored shorts/low shoe and washed denim shorts/Chelsea boot contact. This proves selected independent operation fidelity and exact swap representation, not whether any illustration visually fits perfectly or is stylish. Remaining 128 distinct v0.5 part files were not independently downloaded/decoded; other exact compositions were not reproduced at this checkpoint. No claim of full pack readiness, visual approval, actual browser GPU/Canvas equality, runtime cache or real-device performance.

Reproduce from a trusted independent art checkout or Git-verified copy (with its sibling outfit-v09 archived master), pinned to the reported commit:
```sh
node app/import-art-pack.cjs audit "$ART"
NODE_PATH="$PWD/node_modules${NODE_PATH:+:$NODE_PATH}" node app/art-handoff-audit.cjs "$ART" 5b2a196ca271356bfd7d98258812c131156a1268 app/fixtures/art-pack-0.3.0-manifest.json bottom-b02-f05-untucked bottom-b02-f01-untucked bottom-b09-f09-tuck-linen bottom-b16-f05-untucked contact-f14-shorts
npm test
```
The source commit argument must match the independently verified checkout; the program is not a Git signature verifier. Existing exact compiled approval boundary (docs/37 and docs/40) unchanged. Full final npm test EXIT 0; actual current Chromium runner exit 2 (executable missing, all ten NOT RUN). Build `9d36a0d2375326221d97`; prior native desktop evidence is older, real iPhone/owner trials deferred.

## App readiness verdict
**Mechanically compatible for the selected QA cases; not production-approved.** No art branch edits, merge or new artwork imported into active app; no deployment. Existing original six, local original photos, saved/worn history, private Site v3 and existing app designs remain unchanged. The independent art lead continues 31 remaining tops/layers and compatibility/recoloring work. An owner-reviewed exact-case ledger is required before production compile; later verify approved pack in actual browser, offline PWA and target iPhone, including swaps, history and Layout fallback. No broad generalized coverage or new palette UI without the validated art handoff.

## Next application assignment
Gate H production resilience: independently stress-test closet/backup limits, exact original/history preservation, stale writes, quota and interrupted/corrupt imports; measure synthetic byte budget and surface safe recovery, fix demonstrated issues only. Then accessibility and narrow-screen QA, full native-browser regression when executable exists, and release candidate documentation. Gate B real garments/capture, Gate D owner visual approvals, Gates E/F real style/shop usefulness and Gate H authenticated iPhone remain deferred, not waived. Continue non-gated engineering without requiring repeated authorization; no new art merge/recoloring or private deployment by inference.
