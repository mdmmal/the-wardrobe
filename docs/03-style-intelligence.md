# 03 — Style intelligence and personal knowledge system

## Evidence discipline
Fashion advice is largely practitioner knowledge and preference, not a universal law. The software can be consistent about a rule, but cannot guarantee the outcome looks good. Every rule should have an explanation, examples, exceptions and a status: hard requirement (ownership, budget, occasion selected by user), soft heuristic (visual weight, colors), owner preference, or unknown. Never imply a numerical score is a measured probability of looking good.

## Seed personal profile
Three original overlapping style families drawn from the owner's ten references:
- Rugged heritage streetwear: washed denim and canvas, graphic hoodies, utility pockets, chunky boots, relaxed to very wide trousers, restrained earth/charcoal palettes.
- Elevated streetwear: boxy knitwear/cardigans, relaxed clean trousers, chunky loafers or minimal sneakers, visible base tee, tasteful color accents.
- Vintage refinement / sportswear: rugby and raglan tops, striped knit polos, textured knitwear, light denim, pleated trousers, retro runners, leather accessories.
These are provisional labels, not a rigid taxonomy. Permit mixed outfits and changes of taste.

Initial colors (editable): foundation black #202020, charcoal #48494A, navy #202D47, cream #F1E8D5, white #FAFAFA, stone #BDB3A1, chocolate #62432F, light denim #7999BA; secondary olive #646747, camel #B28A56, taupe #968675, burgundy #702F39; accents cobalt #174C9B, orange #E8813E, mustard #C5A145, forest #254D3D. These are wardrobe colors, not a verified complexion palette. Display color names and representative swatches; actual photo color is affected by lighting and screens.

## Practical styling principles
| Principle | Default heuristic | Exception / caveat |
|---|---|---|
| Contrast | Mix light and dark or create subtle tonal separation | Low contrast works through texture, sheen or pattern |
| Palette | Start with two foundation colors and optional accent | Multicolor prints already contain a palette; not a strict three-color maximum |
| Color temperature | Similar warmth can unify earthy outfits | Navy and brown, cobalt and orange can work with deliberate contrast |
| Saturation | Muted base makes bright accents read intentionally | Several saturated colors can work if balanced; not default |
| Silhouette | Boxy shorter tops often complement relaxed wider pants | Long oversized streetwear works when layering and volume are intentional |
| Top length | Assess relation to waistband/hips | Long tee layer may be an intended contrast |
| Trouser rise | Higher rise may improve perceived leg length | Comfort and actual rise measurement matter more |
| Hem and footwear | Wider hems often benefit from substantial shoes | Slim shoes can work for a deliberate contrast; check actual hem drag |
| Visual weight | Balance bulky outerwear with meaningful lower-half volume | Narrower pants can create intentional contrast |
| Layering | Base layer should fit beneath outer garment; collar and hem visibility intentional | Open cardigan over tee differs from closed cardigan; masks differ |
| Texture | Combine knit, canvas, leather, denim with coherent mood | Tonal outfits often benefit from texture contrast |
| Formality | Context and footwear should agree with occasion | Streetwear plus tailoring can be intentionally mixed |
| Focal point | Let one dominant item or graphic lead | Graphic-heavy outfits can be deliberate but need feedback |
| Pattern | Coordinate scale and colors of visible patterns | Use a neutral anchor rather than banning all pattern mixing |
| Accessories | Support existing palette, visual weight and purpose | Metal mixing and nonmatching leather are not automatically wrong |
| Fit | Evaluate actual garment dimensions and worn photos | Label sizes vary; never infer exact fit from height/weight |
| Comfort | Weather, movement and personal comfort outrank look | User can override manual weather preference |
| Versatility | Prefer items unlocking useful missing recipes | A statement piece can be worthwhile for a deliberate occasion |

## Seed color pairings and how to apply
- Navy + cream + chocolate: relaxed knit, light trousers, grounded leather; optional white base.
- Olive + washed black + dark leather: textured sweater, wide dark denim, substantial shoe.
- Brown + taupe + wheat: tonal hoodie/cargo/work boot look; vary value and texture.
- Charcoal + black + wheat: work jacket, carpenter pant, boots; lighter footwear acts as contrast.
- Cobalt + white + orange: saturated top and small accent, neutral bottom; optional brown shoe.
- Light denim + navy + cream: retro sportswear, cream runner.
- Navy + butter cream: rugby stripes, ivory carpenter/straight trousers; brown accessories.
- Chocolate + ivory: striped knit polo or cardigan with tailored relaxed trouser; leather sneaker/loafer.
- Stone + navy + white: sweatshirt, base tee, relaxed cargo.
- Beige + dark brown: textured cardigan, pleated trousers, tonal leather.
- Forest + cream + dark brown; burgundy + charcoal + cream; washed grey + white + navy are candidate extensions, not verified owner preferences.

Color engine design: retain named palette family, actual representative sRGB hex, optional secondary colors/pattern, finish and owner correction. Classify by nearest curated family with manual override; optionally derive median/cluster from foreground pixels, not whole background. Do not use hue-wheel pairing alone. Apply rule on garment role, visible area and accent usage, not just arbitrary pair distance. Unknown color means ask or show caution, not reject all.

## Outfit recipes
A recipe specifies required roles and acceptable item archetypes, optional slots, style families, occasion, palette examples, silhouette expectations, positive rationale and exceptions. Required slots normally include top, bottom and shoes. Outerwear and accessories optional. For intentional two-piece sets, use a group association, but still check components. Initial fixtures in `spec/recipes.seed.json` cover reference families. Proposed mature library 40–60 curated recipes, 80+ pairings, 50+ garment terms and 20+ lessons only if useful; do not inflate counts at expense of quality.

### Generation procedure (deterministic)
1. Validate inputs: selected occasion, desired style, anchor/locked IDs, availability, optional manual climate and candidate mode.
2. Find applicable recipes. Enumerate small role pools from owned active items; include candidate only in explicit preview mode. Exclude missing/archived/unavailable; do not reuse one item in incompatible roles. Preserve locks.
3. Prune incompatible slot and layer combinations; separate rendering limitations from clothing incompatibility. A valid outfit may lack a usable mannequin asset and still show layout.
4. Score/order remaining combinations using interpretable ordinal signals: exact recipe fit, owner preferences, palette coherence, silhouette/visual weight, occasion, novelty and wear history. Hard constraints outrank soft ranks. Unknown attributes reduce confidence/explanation specificity, not automatically style quality.
5. Deduplicate using canonical garment IDs for core slots; avoid counting trivial accessory changes as distinct. Prefer diversity in top/bottom/shoe combinations. Cap enumeration and return up to 3 useful variants; no random filler. Deterministic tie-break by recipe ID and stable garment IDs. Owner can shuffle with explicit seed.
6. Explain two or three concrete reasons, one conditional concern if needed, and one viable substitution. If no complete valid combination, say why and identify missing role, never fabricate ownership.
7. Record feedback only upon explicit rating. Prefer repeated owner decisions over generic assumptions; allow undo/reset. Distinguish garment fit issue from entire outfit preference. Track dates and recipe version for later comparisons.

No mandatory scoring weights. Earlier suggested 25% proportions / 25% color / 20% style / 15% occasion / 10% texture / 5% accessories are historical illustrative assumptions, not validated. Prefer ordered rules and transparent qualitative explanations in v1.

## Fit and measurements
Measure best-fitting garments laid flat and note measurement method, units and desired ease. Top: chest pit-to-pit, shoulder seam width, back length, sleeve from specified seam. Bottom: waist flat, front rise, thigh flat at specified point, inseam, knee width, hem opening flat. Shoe: model/size/width and actual comfort. Body: height, chest, waist at intended rise, hips, shoulder width, torso length, inseam, arms; collect only what owner wants to provide. Wingspan does not equal sleeve measurement. Normalize cm/in (1 in = 2.54 cm); distinguish flat width vs circumference, never double unless same definition. Use actual preferred garment ranges and compare like-for-like with candidate listing. Unknown measurements -> 'verify fit'; no size recommendation from height alone. Track garment shrinkage and alterations if relevant. Mannequin proportions are a visualization parameter, not garment fit evidence.

## Shopping logic
For each candidate, collect price, shipping, optional tax, condition, measurements and return status (unknown allowed), style and role. Total delivered cost only when known; show partial cost otherwise. Compare to explicit item or remaining budget. Generate complete outfits in two runs (owned-only baseline and owned-plus-candidate), count distinct core outfits that include candidate and were not already possible with an owned equivalent; distinguish exact new combos from newly enabled recipe families. Similar replacements can inflate combo count, so flag near-duplicates and report redundancy. Show examples, not just a number. Optional cost per new outfit enabled = known cost / distinct new outfits; not cost per wear. Candidate ranking: fit confirmed/uncertain/poor; budget ok/unknown/exceeded; gap usefulness; style match; duplicate risk; condition. Prefer 'strong candidate', 'consider', 'verify fit', 'low priority', 'pass' with reasons. Do not promise bargains or purchase automatically.

Search dictionary starter: relaxed straight carpenter pants; washed multi-pocket utility cargos; double-pleated wide-leg trousers; boxy waist-length textured knit crewneck; vintage striped knit polo; heavyweight raglan sweatshirt; washed graphic zip hoodie; duck canvas active jacket; chunky penny loafers; retro mesh/suede running sneakers. Add filters for garment measurements, color, size and price ceiling. Generate URL-encoded search queries or copy text for chosen marketplace; check URL endpoints before hardcoding. User opens results; no live inventory or lowest-price claim.

## Learning content acceptance
Each lesson has title, practical principle, visual example, exception, short check and source/provenance. Initial lessons: neutral palettes; saturation; tonal texture; accent color; top length; trouser rise; wide-leg hem and footwear; layering; visual weight; formality; pattern balance; measuring tops and bottoms; thrift inspection; search vocabulary; cost and versatility; taking fit photos. Personal examples only with owner permission; use original diagrams or approved generated assets for deployment. See research register for source and limitations.

## v0.2 additions
Elevated Everyday is the fourth overlapping family; comfort and effort are independent filters. Shoe-first anchor is a primary path, accessories are explicit finishing roles. Category target generation, full-outfit substitute validation, candidate dedupe and abstention policy in docs/08 supersede any older suggestion to always return a fixed count. Count new core outfits separately from finishing upgrades; no arbitrary scores or claims of verified fit.
