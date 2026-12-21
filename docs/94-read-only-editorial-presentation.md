# Phase 2 / 3 — read-only editorial presentation, first increment

December 20, 2026 — main, candidate only. Continues docs/87 and docs/93.

## Problem and behavior

The approved 512 × 640 cutout derivative is transparent and contains a complete
garment, but its rectangular canvas does not express the garment's visible
aspect ratio. The existing photo display can therefore make very wide or narrow
items look disproportionately small. Original photos also used cover in some
closet cards. The user wants the composition to look like an editorial flat lay,
but the system must not invent fabric, erase a second shoe or change a color.

- Live owned Closet cards always contain the full original/framed rectangle.
- For an accepted cutout only, a bounded native-canvas read extracts the envelope
  of **all nonzero alpha pixels**, not an inferred garment outline. The full
  source raster remains unchanged. Fit uniformly scales and centers that
  envelope inside the available display slot with a fixed safety margin.
  ResizeObserver reapplies it on slot-size changes. No new image is encoded.
- Unusable alpha envelopes (opaque, empty, tiny, edge touching, unexpected
  dimensions), missing browser support and decode/canvas errors decline to the
  existing contained image. An original-photo fallback clears the adjusted
  geometry. Old observers disconnect on each main render; stale load callbacks
  cannot manipulate the new view.
- Owned Style Layout uses the same accepted cutouts and contrasting photo
  rectangles for unisolated images. Main garments receive more space than small
  accessories. Expanded outfits use a six-column responsive grid: garments
  and shoes/bags span three columns, small accessories span two, with
  role-specific image heights. Every selected slot remains represented.
- Saved/worn historical layouts and sample displays retain their original
  render path. No store, schema, asset mapping, original RGB, crop parameters,
  snapshot bytes, source imagery or ownership changes. No paid service or
  external data transfer.

This is a conservative first stage, not automatic folding, warping or
pose prediction. It does not fix shadows, perspective, wrong orientation,
isolation errors or exact appearance across different lighting. A later
calibrated capture/photometric experiment should use a neutral reference and
show the before/after, with abstention on uncertain evidence. Do not normalize
all garments to one brightness or recolor based on name. No application should
be published until the owner photo availability incident is closed.

## Evidence and next acceptance

- Actual source module: synthetic broad top, vertical denim, separated shoes,
  pale garment and translucent edge detail; 160 role/size fits check each
  alpha envelope is centered, padded, complete and aspect-preserving.
- Empty, opaque, tiny, edge-touching, wrong-size and invalid geometry
  decline. Native canvas pixels in a simulated DOM resize and load adapter
  verify reset and stale-render cleanup. Markup tests cover live/historical
  separation, original fallback and all selected slots.
- Full default source suite: 42/42 commands, 162 PASS lines; local release
  99eb3802c27b225734d2 builds. Native browser assertions staged for closet
  envelope containment, original containment, no additional writes and live
  composition. Browser/model binaries unavailable; those assertions and real
  iPhone visual validation are **not run**. Prior hosted CI run 50726892003
  failed. No deployment.
- Next: contextual swatch ranking and concise garment recognition/confirmation
  UI. Retain the owner's original photo, don't claim wash/material composition
  without evidence, and do not assume optional tags when building outfits.
  A usable visual uniformity benchmark still requires owner-approved photos
  spanning dark/light fabrics, patterned garments, separate shoes and
  similar foreground/background colors.
