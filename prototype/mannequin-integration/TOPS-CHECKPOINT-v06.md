# Sheet 01 native tops — art-pack-0.6.0
Date: 2026-12-19. Branch: `art/mannequin-integration`. Parent: `5b2a196ca271356bfd7d98258812c131156a1268`. All writes isolated to this prototype. No app import, merge, deployment or device approval.

## Scope and completion
Four additional cells are internally desktop-reviewed in exact compositions: T02 white regular crewneck, T09 cream ribbed knit polo, T12 blue Oxford button-down, T13 white relaxed poplin. T07 navy/cream Breton and T14 brown camp collar have actual registered parts and cases but are **diagnostic only**. T07 still has collar-edge registration gaps on the native neck; T14 exposes a triangular portion of the original base tank under the deeper V. Do not erase or repaint original exposed chest pixels to force compatibility. The board has 5/16 reviewed tops including T01; 2 prepared candidates and 9 unprepared tops.

The overall inventory is 57/84 internally reviewed (67.9%), 2 prepared diagnostic cells, 25 reference-only. 65 registered assets including the six historical pieces; 169 independent cloth/contact parts; 335 exact recipes, 191 internally reviewed, 136 diagnostic candidates and eight historical candidates. A real garment photo, owner approval and physical-device test remain separate gates. The art is an editorial illustration, not a photoreal product identifier or simulation.

## Independent composition
Each new individual worn source was generated against the exact reference board and original native master and archived; it is authoring material only. `tops-spec.json` stores native SVG cloth traces and translation, `tops.cjs` registers tightly cropped RGBA parts and scoped master-only shoulder/cuff contact masks. No new master, source body layer, image of whole outfit, universal scale or standalone generated face is used in the runtime ops. Pale backdrop pixels connected to the outside contour of the blue and brown shirts are removed with a bounded edge flood; internal buttons and fabric are not thresholded. Hand-traced edges remain approximations. Shirt placement uses integer translations only. Actual silhouettes and fabric folds from the individual worn sources remain editable by independent swaps.

The short/long sleeves remain individual cloth with the rest of the relevant top, not a simulated articulated sleeve. Initial master shoulder strips were corrected using bounded master-only shoulder masks. Two long shirts required narrow original wrist contact masks above cuff edge. The correction applies only when the individual top is selected. Four top-specific high-rise tuck parts taper the central torso behind B09/B10's waist while preserving original full-length sleeves. This is not a generic tuck for other rise/waist/outerwear combinations; no new belt, tie or jacket pairing is claimed. T07's neckline and T14's deep opening remain explicit blocked candidates.

## Exact cases and regression
24 authored exact tuple recipes: 17 reviewed, seven diagnostic. Four tuck-capable tops tested across seven tucked cases. Every reviewed tuple uses a previously reviewed lower hem/shoe contact; candidate tuples are not release support. `tops.cjs` compiler rejects any missing tuple. `prior-v05-lock.json` locks every previous part hash and registration, every previous case record and the original pose. Coverage record explicitly distinguishes reference-only, prepared-candidate and reviewed.

- [All 24 actual light-background compositions](evidence/tops-v06-all-cases.jpg)
- [Registered neck/sleeve contacts, including blocked candidates](evidence/tops-v06-neck-cuff-detail.jpg)
- [Seven high-rise tuck compositions](evidence/tops-v06-high-rise-tuck.jpg)
- [Dark-background contact detail](evidence/tops-v06-dark-detail.jpg)
- [Exact case support matrix](evidence/tops-v06-support.csv)
- [Compiler, immutable prior pack and swap locality log](evidence/tops-v06-locality.txt)
- [New case deterministic rendering and part ownership log](evidence/tops-v06-render-qa.txt)
- [Existing eight original frames and 23 swap regressions](evidence/tops-v06-regression.txt)

## Next
Correct T07 neckline and T14 opening without replacing original anatomy; create remaining T03–T06, T08, T10–T11 and T15–T16. Then the 16 outer/knit layers, with native contact rules for collar, underarm, hem, belt and cuffs. Material-aware recoloring only after base fit and compatibility. Owner acceptance, physical iPhone and actual app import remain outstanding.
