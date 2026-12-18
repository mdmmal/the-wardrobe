# 10 — Depth-aware artwork: consolidated production contract v0.6
Recorded 2026-12-17. Authoritative on mannequin, generated asset production, compositing and visual acceptance. Supersedes conflicting v0.2/v0.3 proposals in docs/04, docs/09 and the old SVG pilot. Other product requirements (especially docs/08 shopping) are preserved.

## 1. Decisions and observed evidence

| Revision | What happened | Disposition |
|---|---|---|
| v0.2 | Procedural SVG style/layout pilot at 360×576 and proposed 1000×1600 geometry. | Archive as UX/state proof, not compatible with new raster geometry. |
| v0.3 | Owner approved a brown-skinned, smooth-faced, relaxed front mannequin based on personal reference photos. Generated an isolated tee; uniform scaling and translation reduced exposed tank straps, but the owner identified a visible rear crewneck collar. | Master accepted; first tee rejected. |
| v0.4 | Generated the tee actually worn on the master, then isolated only visible fabric with a second AI generation. The cutout fits native canvas; an item-specific base-visibility mask hides leaked shoulder/tank pixels. Neckline improved. The owner identified a continuous inside sleeve rim crossing the arms. | Worn-first pipeline retained; flat single-layer composite rejected. |
| v0.5 | Manually traced both rear sleeve regions; rendered rear sleeve before body and front sleeve afterward. Original artwork bytes unchanged. Pixel differences confined to cuff bounds, light and dark. | **Owner explicitly approved the corrected sleeve appearance:** “yes this works”. |
| v0.6 | Consolidation of original project, master, approved single-tee visual experiment, documented scaling contract and next tests. | Saved checkpoint. No new garment or multi-outfit proof in this documentation increment. |

Owner approval is visual approval of this single tee and correction only. It is not approval of every asset, every combination, automated extraction, physical fit, phone behavior, or production release. Gate A remains open. Prior artwork is evidence, not a catalog of owned items.

## 2. Immutable master
- ID **pilot-front-a-v3**; canvas **992×1585 px**; origin top-left; positive x right, y down; screen-relative side labels.
- Approved master: `assets/mannequin/pilot-front-a-v3__master.png`. True RGBA; preserve bytes. Hash and 21 approximate visual landmarks in `spec/master-geometry.json`.
- Warm brown skin, smooth faceless head, short hair, exact relaxed front Pose A, same proportions and stance for all rendered garments. The base includes a dark neutral tank and shorts for modest coverage.
- Proportions are artistic approximations of the owner's references and known approximate build; not measured anatomy. Never use the canvas to calculate sizing, actual fabric drape, reach, waist or inseam.
- Never regenerate the body at runtime. Never rescale, distort or recolor body per garment. Different pose/body version means a distinct master and revalidation of all compatible artwork.
- Full-height raster layer, transparent outside fabric, no logo or watermark, no baked stage/shadow. Normalization rule: retain native source, record dimensions; clip or map with explicit translation/uniform scale only if minor and visually reviewed. 992×1585 is the render canvas, not a promise about generator output. If significant deviation, regenerate rather than distort. The accepted tee needs identity placement (0,0,1).
- Concept board, private inspiration photos and old mannequin SVG are not production geometry. Do not publish private reference material or the owner's body photos. The customized master is personal-use art, not automatically cleared for public release.

## 3. Reliable workflow: generate the garment worn first, then prepare it
1. **Plan the variant**, one silhouette at a time. Choose actual garment category, fit, material, color, sleeve, hem, rise and intended layers. Define what must be behind/in front of body at openings and contacts. Label an illustrated equivalent as generic, not the exact owned piece.
2. **Generate dressed reference** from exact master PNG (docs/11); explain actual drape, occluded rear fabric, coverage, unchanged pose. A full outfit reference is not a runtime wearable layer. Save raw generated image.
3. **Extract the visible garment**, with true transparency. Built-in image generation produced the current cutout, not lossless segmentation. Prefer a deterministic local mask/cutout of exact dressed pixels if a suitable offline procedure is demonstrated, since a second generation can change shape/shading. Not yet implemented/validated. Do not assume a general background-removal model segments clothes separately from body or infers hidden surfaces.
4. **Register and inspect** against master. Check exact canvas/alpha and actual contours, fabric, holes, front/back edges, color. Recompose on immutable master, not the newly generated body. Inspect on light/dark and at full size and close-up. A visually pleasing dressed reference alone never passes.
5. **Author local depth regions** only where overlap requires. Mark rear fabric (inside neckline, sleeve rear rim, rear hood, behind hand, etc.) and front fabric. Use vector path masks with bounded zones, exact source coordinates, and named contact points. For base garment leaks, use a narrowly reviewed temporary base-only visibility mask; do not erase the source body or use global clipping indiscriminately. If a neckline or shorter garment reveals baked-in tank/shorts, do not paint fake skin: reject mannequin support unless a compatible alternative neutral base or correct variant is approved.
6. **Inspect contact pairs**: garments independently and with relevant adjacent garment shapes; see section 6. Record item-version-specific compatibility and exceptions. Keep color variants separate until proven recolor preserves material/print. If a color variant reuses the exact verified geometry and alpha, it may reuse masks only after checking identity/geometry and doing representative render QA.
7. **Promote selectively**: visually approved standalone = eligible for pilot, NOT all combinations approved. Device and interaction tests plus outfit review required for release. If unsupported, Layout or photo fallback remains valid; do not reject the styling suggestion solely because the mannequin cannot illustrate it.

The user wants personal utility, not a garment production studio. Aim for a small reusable assortment and add specific pieces when they unlock useful actual outfits. No paid runtime API. Image generation is an upfront optional manual workflow subject to access/limits; saving metadata and compositing does not consume image-generation calls.

## 4. Layer engine contract

Current implemented, verified replay (single tee):
- Load the approved PNG master into a temporary body buffer.
- Create front/rear garment buffers from the same raw PNG. Rear-sleeve path masks select the inside lower rim. Front buffer subtracts precisely those same regions. Source pixels remain intact. Render rear buffer → base mannequin with the tee-specific shoulder visibility mask → front buffer.
- At full opacity this restores correct arm occlusion; exterior sleeve rim remains where arms do not cover it.
- v0.5 exact regions: rear masks are 2 SVG path strings in `spec/renderer-assets-v06.json`; base visibility mask is [[0,258,432,147],[559,258,433,147]]. This mask is specific to the fixed identity placement of one tee and is only applied while it is selected. It is not a general-purpose shoulder template.
- No isolated garment back collar, skin/arm painted into fabric, repeated forward/back alpha layer, or fake occluded cuff lip.
- Browser candidate uses Canvas 2D Path2D and alpha compositing. UI can stay ordinary HTML/CSS; Layout may remain DOM. Canvas makes visibility/order deterministic for this illustration and allows export. The runtime requires no AI calls. The HTML prototype has syntax checks and independent Node-rendered evidence; live browser/interactivity/iPhone performance remain unverified.

Proposed extension for multiple pieces: use explicit component passes and a small set of contact-zone ordering rules, not global garment z-index. Each garment has one canonical outfit item ID and pose-versioned asset ID; layer state (open/closed/tucked/untucked) selects specific variant. Base receives union only of explicitly active, valid compatible base-hide regions. Rear components can belong behind specific adjacent parts, not necessarily behind the entire body: pants/footwear, front/rear jacket, wrists and bag straps are different interactions. Preserve original asset buffers; cache decoded originals and reusable masks; profile iPhone before adding optimization. Render from the canonical outfit after every swap, including recreating body buffer, so removed garment masks cannot leak into new look.

Conceptual interface:
    render(outfit, master, approvedAssets, interactionRules)
      -> {preview, unsupportedSlots, renderingWarnings, fallbackMode}
Order components deterministically; validate active rules and detect conflicting ordering constraints before drawing. A conflicting/unknown contact is unsupported, not silently sorted by guess. Prefer small explicit pass rules over generalized dependency graph machinery unless future evidence demands it. Use compositing mask paths only from approved local manifests (validate simple constrained coordinate/path syntax; no imported executable SVG markup).
 
### Contact-zone rule examples (proposed, not all implemented)
| Contact | Intended order | Required review |
|---|---|---|
| Crewneck and neck | rear collar behind neck, only front collar visible where naturally worn | no tag/interior over skin; no tank leakage |
| Short sleeve and arm | rear interior -> arm -> front fabric | visual sleeve fix approved for one tee; re-trace on new cut |
| Long sleeve and hand/watch | body, sleeve front/back per shape, visible hand and watch only where uncovered | no floating wrist, hand loss, jewelry drawn through sleeve |
| Tee and waistband | tucked tee under waistband; untucked tee above trouser waist | independent tuck variants; no baked base showing |
| Trouser hem and shoes | shoes at foot anchors; fronts of full-length hems cover appropriate uppers; cropped hem above shoe | no visible toes through shoe or shoe painted across denim; no broken ankles |
| Hoodie/tee and open jacket | rear jacket/hood where needed, inner layer, front outerwear panels | transparent opening, inner piece visible, sleeve bulk and overlap |
| Cap and hair | crown behind/over hair and front brim as necessary | no detached hat, body pose not altered |
| Necklace and collar | chain behind fabric when covered; visible necklace front on exposed region | correct neckline/chain length, no impossible transition |
| Bag and clothing | rear straps behind body/layers, front strap/pack as designed | hand grip and strap contact, avoid arbitrary across-body order |

For each candidate decide component scope at the smallest contact zone. Use masks on garment itself, or underlying specific layer, only if warranted. Do not make one two-layer system globally solve every garment. For pants with concealed shoes, long-sleeve jewelry, closed jacket, alternate variants without correct coverage, explicitly report unsupported or fall back to Layout.

## 5. Asset metadata and visual mapping

`spec/renderer-assets-v06.json` holds the currently evaluated real asset and pose. `spec/asset.example.json` describes a future uncreated example. Asset IDs are distinct from closet IDs; garment type, cut, length, material, color/finish and pose revision are versioned, while actual closet owns photo/measurements and references the best generic equivalent. Flat-layout representation is separate product illustration or real cropped image; never reuse a worn cutout as full product flat without labeling. A garment can be valid to style with zero available worn asset. Actual fit/photo stored independently. The first tee does not yet have a dedicated flat-lay file.

Statuses: draft -> registered -> isolated visual pass (owner or reviewer) -> compatible test pass (specific pairs/triples) -> device acceptance -> release. Reject/retire invalid assets; historical outfits retain original asset-version association or clear fallback. Record checks with date and test case, not just blanket approved. No synthetic scores. An untested pair does not become supported because both standalone items passed. Uploaded real closet items are never made owned by generic assets.

## 6. Scaling without combinatorial explosion
Do not test every possible color × garment × outfit combination. Test the small style- and geometry-relevant contact interfaces, then critical combined looks:
- Fit/length families: boxy crew tee vs regular/long top; short sleeve vs long sleeve; tucked vs untucked; relaxed/straight vs wide/stacked vs shorts; low vs high shoes; open vs closed outerwear. Fit/length changes may fundamentally change masks. Only same-shape verified colors may inherit a tested shape class.
- For each new item: baseline on master (light/dark, front & zoom), one neighboring representative of each relevant supported geometry class, plus one stress case. Record which exact asset revisions pass. Test a representative of a new class before claiming compatibility; avoid blanket class inheritance for independently generated artwork.
- Use a sparse list of verified pairs keyed by asset/variant revision and contact zone. Pair coverage does not prove three-way overlap: test tee + pants + shoes (head-to-foot), tee + jacket + pants, sleeve + watch + jacket, shirt tuck + belt + trousers, and a complete benchmark outfit. Unknown pair = unverified; present preview only as experimental or use Layout, not a runtime failure or a reason to reject style match. Verified compatibility of styling/colors and rendering are different fields.
- Keep small batch queue, track generated attempts, preparation minutes (manual mask and review), failures and rejection reason. **Proposed efficiency threshold for review:** after the next 4 new asset families, if the median needs >10 minutes of manual registration/mask authoring or >2 generated attempts per usable worn variant, pause and evaluate simpler geometry or curated flat/photo-first solution. This is a proposed time discipline, not measured productivity or a promise about free model access.
- No full catalog until one swappable top/bottom/shoe outfit and one tested outer/accessory interaction works. Then 3 benchmark looks and real-phone QA. No requirement to force 63 types; prioritize owned style coverage and missing shopping targets. A photo-first fallback guarantees core usefulness even if high-quality raster authoring is too laborious.

## 7. Current test plan — next action in order
A0 master and approved tee: done for isolated visual, owner accepted sleeve fix. Replay existing render evidence in `prototype/depth-v05`.

A1 (next): generate a washed dark relaxed straight jean on the exact master with existing tee visible where appropriate. Extract jeans only; confirm hem, knees, waistband, narrow arm/hand interactions and coverage of charcoal shorts. Start with untucked tee; no simultaneous tucked variant. Generate a neutral cream/gray retro low-top sneaker *pair* for exact foot stance. Prepare contact masks where needed. Test shoes with jeans, no exposed bare toes; jeans with tee; assemble full tee/jeans/shoes with independent swaps. At least one alternative bottom or shoe of different geometry before claiming interchangeability. Label all examples hypothetical/sample, not owned.
A2: open charcoal hoodie/overshirt as outer layer over equivalent tee + test one silver chain or watch; validate rear/front separation, cuffs, hand visibility, opening. Add layout companion for tested pieces, not every family.
A3: build a compact two-mode Layout/Mannequin proof with canonical item IDs, exact pose and masks, real photo fallback, 3 style benchmarks with at least one everyday comfort look. Confirm actual iPhone interactions, memory, offline install after caching, reduced motion and stability. Existing v0.2 style pilot is legacy UX/state proof and accepts old artwork only; do not represent it as integrated.
A4: gate review: check creative quality, practical appearance, preparation time, owner acceptance and real device evidence; choose expand, simplify or use photo-first fallback. Only then integrate actual closet data, shopping and recommendations according to original scope.

## 8. Evidence references and stop criteria
- v0.5 actual cuff comparison and full renders included under `prototype/depth-v05/qa`. QA pixel check: 1,608 changed pixels on light, 1,607 on dark, confined to cuff rectangles x244–361 or x628–751, y524–560. Original master and tee hashes unchanged. No claim that all future assets produce local-only changes.
- v0.4 dressed source RGB difference means of 5.75 face, 8.26 forearm, 5.99 leg (0–255) observed in sampled interior regions: image generation does not preserve exact master outside the garment. Therefore reconstruct with original master, not regenerated outfit body.
- Current tests are independent Node Canvas rendering and static HTML syntax verification, not browser end-to-end. Verify target device before release.
- Owner's body photos remain private and are not included. Existing private Pinterest screenshots stay in separate folder; do not deploy. New artwork and mask code are local files, not cloud service or live AI.
- Stop for changed pose, transparent holes with incorrect real-world depth, displaced sleeve seam/collar, exposed neutral base, incompatible hem, fake cloth through body, poor rights/privacy, or unbounded authoring cost. Do not “fix” with false anatomy, forcibly stretch, or falsely call the illustration an exact fit.
