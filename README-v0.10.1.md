# The Wardrobe
## Personal styling studio — consolidated project checkpoint v0.10.1
**Recorded:** 2026-12-17 • **Status:** local-first Personal Studio pilot implemented; v0.9 art candidate still pending owner/device review; Gate A open

A private, zero-recurring-cost personal styling tool: help the owner assemble outfits, understand why they work, track real wardrobe, and shop intentionally. Support editorial Layout, illustrated Mannequin and actual Worn photo from one canonical outfit. Free/local-first is a requirement; no mandatory AI service or live shopping provider. The illustration is an artistic approximation, not a fit predictor.

## Start here
**v0.10.1 mobile candidate:** [Standalone HTML](prototype/closet-v0101/Wardrobe-Personal-Studio-v0.10.1.html), [mobile correction](docs/17-mobile-preview-v0101.md), [independent UI/UX design brief](docs/18-ui-design-session-brief.md). Owner reported missing mobile images; exact root cause unconfirmed. Native-render parity tests pass; actual iPhone/browser test outstanding. No new asset or UI art direction accepted.

**New v0.10:** [Personal Studio HTML](prototype/closet-v010/Wardrobe-Personal-Studio-v0.10.html) — standalone working-code pilot for actual closet, Style, Shop, Looks and Backup; [implementation and acceptance checklist](docs/16-personal-studio-v010.md). Real browser/IndexedDB/device behavior unverified; test before relying on personal records. Earlier status below is historical for v0.9.

**Current checkpoint:** [docs/15-contact-correction-v09.md](docs/15-contact-correction-v09.md) — owner identified flaws in v0.8 cap, collar and cuffs. Inspect the before/after and [prototype/outfit-v09/Wardrobe-Contact-Correction-Pilot.html](prototype/outfit-v09/Wardrobe-Contact-Correction-Pilot.html). Mechanical independence proven; visual acceptance pending. Browser/device not tested. Prior v0.8 is historical rejected art, not production-ready. Use spec/renderer-assets-v09.json for current metadata.

1. **docs/10-depth-aware-assets-v06.md** — authoritative current visual/asset workflow, depth rules, evidence, compatibility policy and scaling plan.
2. **docs/12-next-validation-and-handoff.md** — immediate next proof, pass/fail matrix, stop rule.
3. **docs/11-worn-first-prompts.md** — exact prompts used for the dressed-reference and visible-fabric extraction experiment.
4. **prototype/depth-v05/Wardrobe-Depth-Test.html** — executable offline single-tee before/after viewer; source art and verified Node-rendered QA in sibling folders. Browser/device runtime not verified.
5. **spec/renderer-assets-v06.json** and **spec/master-geometry.json** — actual native master, independent tee layer, mask paths, exact hashes, narrow approval status.

## Full original product documentation (preserved, updated where needed)
- docs/01-product-and-decisions.md — requirements and decision ledger.
- docs/02-experience.md — screens, workflows and interaction.
- docs/03-style-intelligence.md — principles, recipes, outfit/fit/shopping reasoning.
- docs/04-visual-system.md — art, flat layout, animation and asset management; revised geometry and depth references.
- docs/05-architecture-and-data.md — proposed local-first architecture, database, safety and renderer integration.
- docs/06-build-plan-and-qa.md — release gates, tests, risk register.
- docs/07-research-and-evidence.md — previously verified references plus evidence limitations.
- **docs/08-shopping-v02.md** — unchanged intentional shopping spec: 0–3 justified category targets, visual in-store missions, Pinterest recreation/substitutions, shoes-first, accessory targets, Elevated Everyday, honest abstention; retailer live search optional and unapproved.
- docs/09-asset-generation-and-pilot.md — updated prompt/generation summary.
- AGENTS.md — working instructions; preserve scope and current evidence.
- spec/ — proposals plus actual visual test metadata; not actual closet inventory.
- prototype/style-pilot.html — historical v0.2 procedural SVG UX/state pilot. NOT integrated with 992×1585 depth renderer.
- evidence/asset-experiments/ — failed original isolated tee and subsequent experiment evidence; not release art.
- private-reference/ — original privately supplied Pinterest inspiration and concept board for local reference only.

## What is established
- Owner accepted the exact brown-skinned smooth-faced relaxed front mannequin. Native 992×1585, immutable pilot-front-a-v3. Personal reference photos approximated proportions but were not used as exact measurement data.
- Owner rejected isolated-shirt rear collar and the single-layer sleeve issue. Corrected v0.5 render separates rear sleeve -> arm -> front sleeve. The owner explicitly approved that sleeve result on 2026-12-17.
- Original master + ecru tee unchanged. v0.7 adds independent washed charcoal denim, cream retro runners and espresso penny loafers. Two complete example outfits visually inspected and deterministic swap tests pass in Node; new owner review and browser/device verification pending. v0.8 independent open jacket and black cap were mechanically successful but owner-rejected visually. v0.9 corrected candidate uses source-clipped fabric, fitted cuffs, neck contact, cap placement/shadow, and 48 mechanically tested states. All original 12 states match exact rendered pixels. Owner/device review pending. No production catalog.
- Actual wearer/closet photos, other asset variants, fit measurements, recommendation/shopping behavior and live search remain open. Current old Style prototype only demonstrates UX/state with samples; no persistence or actual closet. New depth proof does not implement the broader app.

## Next build
First run the owner/browser verification checklist in docs/16 with actual garments. Do not generate more assets until visual and utility acceptance.
Review v0.9 corrected cap/collar/cuffs explicitly and test actual iPhone/browser operation before asset catalog expansion. Build a third meaningfully different benchmark look only after owner utility review; the current eight are variants of one base. Preserve image-first shopping, matching and real wardrobe requirements for the app. Do not generate a broad catalog now.

## Privacy and sharing
Owner-only project archive. Original private Pinterest reference files retained as in v0.2; do not deploy/publicly republish. Raw personal body/face reference photographs are excluded. Custom master is private personalized artwork; public release approval and rights not verified. Keep backups, photos, measurements, wardrobe, original reference files and evidence out of public deployments. A public static host is a possible later choice only for safe code/assets. No remote repository created or updated by this consolidation.

## Evidence and version precedence
See CHANGELOG.md, docs/10 and docs/12. v0.6 supersedes geometry/prompt/renderer assumptions in older docs; shopping, closet and styling requirements remain in force. The initial v0.2 pilot and new v0.5 prototype are separate. Current release Gate A remains open; no production app, live shopping provider or browser test claimed. Multi-garment visual proof remains limited to these related candidate combos; v0.8 outerwear and cap explicitly rejected, v0.9 pending owner review.
