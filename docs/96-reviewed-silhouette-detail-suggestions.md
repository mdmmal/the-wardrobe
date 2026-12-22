# Phase 2 — reviewed-cutout garment detail hints

December 22, 2026. Source candidate; no publication.

## Narrow, testable recognition

The first detail suggestions use the approved transparent 512×640 raster in
the existing local photo-preparation flow. A single pixel read also supplies
the contextual color profile. No network, inference service, new model
download, or stored recognition score.

A bounded silhouette analyzer checks meaningful solid coverage, margin,
connectedness and bilateral symmetry. A clearly wide upper silhouette whose
outer extensions end above mid-body can suggest short sleeves. For long
sleeves it requires separate visible outer sleeve sections beside the centered
body at multiple heights. For an already selected Bottom category, a wide
short silhouette with a continuous waist region and two distinct balanced
legs can suggest Shorts. The UI presents the observable reason and asks
the user to confirm. No automatic category, type, fit or material assignment.
The rules abstain on opaque images, ambiguous masks, rectangles, long-leg
shapes, highly asymmetric or disconnected masks, weak alpha, or unsupported
categories. Details like sleeveless, folded garments, three-quarter sleeves,
asymmetric design, very wide trousers and camera perspective may not be
reliably distinguishable; heuristic hints are not verified classifiers.

## Intake and persistence

Hints are disposable, associated with the exact accepted view and category.
Existing recorded subtype, field or visual mapping takes precedence. Choose
the offered detail or Skip; manual fields remain available and no action
is required to save. Explicit confirmation uses the same existing catalog
validator and mapping rules as manual edits. The canonical existing field
alone may persist on explicit Save. Original photo, cutout bytes, historical
looks, schema, and storage contracts are unchanged. Image replacement,
original restoration, and category change remove obsolete hints. Geometry
analysis failure cannot prevent applying an otherwise accepted cutout.

## Verification boundary

Synthetic pixel truth tests exercise clear shapes and negative cases, while
actual form-action VM tests check source identity, explicit confirmation,
canonical projection, stale views, skip and non-overwrite. Native UI fixture
staged for a rectangular non-hint and a prepared synthetic short-sleeve
silhouette; not executed without browser binaries. These are not representative
fashion-photo recognition rates or mobile timing. Real iPhone persistence
remains a release blocker, and the private live app stays unchanged.

Next: compact review that groups confirmed and suggested attributes,
followed by a license-compatible local fashion classifier evaluation with
representative held-out photos and explicit field-level precision, coverage
and abstention tests. Don't infer fiber, wash process, brand, exact SKU,
true fit, or hidden construction from shape. A persistent appearance
vocabulary still requires compatibility and historical snapshot review.
