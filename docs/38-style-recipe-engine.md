# Gate E — owned wardrobe styling intelligence (December 18, 2026)

**Source checkpoint, not owner-tested or released.** The application session implements styling guidance independently of the art branch, using the owner's private inspiration themes recorded in docs/03 and docs/32. These are first-pass product heuristics, not measured fashion accuracy, fit prediction or user-approved individual recommendations. No new artwork, external API, backend, data subscription, or live retailer information.

## What changed

- The former matcher returned the first three passing outfits in alphabetical order. It also rejected every advanced/tucked construction. `app/style-rules.js` evaluates explicitly recorded garment types, colors, cuts, materials/patterns where known, occasion tags and construction. `app/matcher.js` now searches all combinations inside its bounded candidate pool, ranks by ordered signals and offers up to three distinct core combinations. No numerical confidence or style score is displayed.
- Core types are actual user metadata (or the exact explicitly linked legacy six equivalents); reference thumbnails, model names alone and artwork availability are not type/ownership inference. Existing untyped quick-intake records retain the narrow historical color/cut rule path if no typed details or advanced construction are present. Partial typed core metadata asks for the missing type rather than guessing. Known primary color, core cut, and user-specified occasion tags remain required. Accessory cut can be unknown on typed looks; it is not meaningful for watches/belts/socks. All pieces still need an actual selected occasion tag.
- Required ownership/availability/slot uniqueness/lock/tuck and construction constraints are separate from subjective recipe, palette, silhouette and pattern abstentions. Manual styling always remains available. No personal body-type, complexion, climate, secondary colorway or fit assessment was added.
- Advanced drafts preserve all selected optional pieces and tuck. Neither missing accessories nor unrequested layers are automatically added. An incompatible locked piece or selected advanced accessory causes no-match rather than state loss. On the ordinary five-slot path the search prefers retaining unlocked selected optional pieces and may omit them if unsupported, with explicit inline feedback and explanation; no locked piece is removed.
- Recipe label and actual reasons appear in Style/Why. Saved/worn rule provenance is historical, no longer re-evaluated by today's rules. Optional schema-3 `styleAssessment` records engine and recipe ID; backup/restore preserves it, malformed/old-schema assessments fail validation. Old records with only method retain their original historical status, no fabricated version.
- The previous six-template Shop remains intentionally small. Before a core-item target, check whether the expanded Style engine already finds an owned option; if so, abstain instead of manufacturing a purchase gap. Limited/uncertain search also abstains. Explicit one-hypothetical-only recipe preview checks target compatibility; comparison uses the same style rules. Actual recommendation search rejects hypothetical and example data. Optional-category purchases are conservatively withheld if the owner already owns items in that category until meaningful gap analysis is implemented.

## Recipe coverage

| Recipe family | Evidence and scope |
|---|---|
| Relaxed athletic | Typed track, fleece sweat or jogger bottoms, sneakers and casual base; no automatic sportswear under elevated-casual lane. |
| Rugged utility | Cargo or carpenter bottoms, recorded workwear-like layers, boots or sneakers; generic boot not assumed to be dress boot. |
| Vintage sportswear | Rugby top, relaxed jeans/tailoring and sneakers, restrained sneaker conditions for refined lane. |
| Tucked tailoring | Chosen full tuck, suitable shirt/tee/henley/polo, tailored bottoms and dressier shoes. Explicit belt loops required for belt recommendation. |
| Layered academic | Collared shirt, knit midlayer, tailored bottoms, dressier footwear; tie needs recorded compatible collar. Check actual layer opening/cuffs. |
| Relaxed linen | Actual linen material on appropriate top; tailored or relaxed bottoms and appropriate shoes. |
| Soft knit / relaxed tailoring / clean casual / easy everyday | Smaller base recipes for knit layers, relaxed silhouettes, casual mixed dressing and owner-tagged occasions. |

Palettes use curated main-color combinations, neutral foundations, controlled accents and earthy tonal relationships from docs/03/32. Multiple bright accents require a curated relationship; multiple recorded prominent patterns and unsupported proportion combinations defer to manual review. Recorded material pairings can break ties; never infer texture from a thumbnail. Pattern scale, secondary colors, exact lengths, drape, footwear bulk and fit remain unverified. This is an intentionally incomplete recipe set; valid fashion combinations outside it are not declared wrong.

Ranking order: keep explicitly selected unlocked optionals where valid, recipe preference for the requested occasion, curated palette strength, relaxed proportion signal, observed complementary materials, stable ID tie break. Values are internal ordinal priorities, not probabilities or validated weights. Up to 20 candidates per unlocked core slot, sorted known/type metadata then stable ID. Three distinct core combinations, not accessory-only variations. Up to 8,000 core combinations and at most four optional variants for the simple path. Explicit advanced optionals are fixed. Search truncation visible in Why and no-match; no purchases recommended when the expanded search was truncated. No wear-history weighting or learning.

## Actual automated evidence

`npm test` runs the design, historical pilot, build/application, catalog, construction, art pack, style and PWA suites. New `app/style-rules-test.cjs` uses synthetic inventory only.

Ten owner-inspiration acceptance cases pass typed recipe and exact slot/footwear-lock selection without manufactured art:

1. Full-tuck white tee, olive overshirt, navy pleated tailoring, leather belt, socks, penny loafer.
2. Rugby top, wide trousers, white low sneaker.
3. Mustard Henley, olive tailored trousers, belt and black derby.
4. Dress shirt, tie, burgundy cardigan, tailored trousers, derby.
5. Dress shirt, tie, forest quarter-zip, straight tailoring, derby.
6. Linen shirt, side-adjuster trousers, loafers, no belt.
7. Oversized tee, straight track pants, sneaker.
8. Oversized tee, straight fleece sweatpants, sneaker.
9. Oversized tee, cuffed joggers, sneaker.
10. Tee, carpenter pants, work boot.

Negative tests cover unknown core type/cut, sample/hypothetical contamination, athletic refined mismatch, unknown or incompatible belt loops, cropped tuck, incompatible tie collar, overlong wide-on-wide proportion review, multiple strong accents/patterns, generic boots outside refined recipes, missing locks, and untagged advanced accessories. Ranking selects the stronger linen recipe despite an earlier-named basic alternative; reversed input is deterministic. The bounded 21-per-slot stress case evaluates 8,000 combinations with three unique results (~100–140 ms observed in this local Node environment, not phone latency). Actual state/render-string test verifies advanced look preservation, rationale label, fallback, versioned history and backup. Expanded Style succeeds for an owned track outfit where legacy Shop cannot check the cut, and prevents a purchase suggestion. Explicit shopping preview cannot pass for two hypothetical garments or enter Style.

The actual browser construction harness has been extended for the typed layered recipe, Why sheet and versioned worn snapshot. **Not run:** existing Chromium executable is a wrapper missing `/usr/lib/chromium/chromium`; physical iPhone unavailable. No owner clothing has been evaluated, and no judgment of aesthetic success is asserted. Do not publish this change before device/owner acceptance.

## Reproduce / next phases

```sh
npm test
node app/style-rules-test.cjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory app/dist
# In a real browser, visit construction-qa.html and matcher-qa.html.
```

Next application priority: catalog-based Shop targets and garment gap/redundancy evidence with the same recipe engine; then owner feedback and repeat/avoid logic only if useful, offline art-pack management and browser/iPhone acceptance. The art branch stays isolated. No new packs are enabled. Gate E remains open until owner rates meaningful real outfits.
