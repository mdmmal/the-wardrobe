# Phase 2 — contextual photo-color review

December 20, 2026. Candidate on main; no publication.

## Evidence and decision

The owner's two sampled blue-gray values (#496274 and #466176) ranked
Charcoal/Forest/Navy in the old one-swatch-per-family distance calculation.
The user manually chose Denim. Reproduce the values using synthetic pixels;
no owner photo or private garment record is included.

The revised appearance ranker uses curated reference shades within existing
canonical color families and perceptual Lab distance, one candidate per
family. Muted blue is available in general context; known jeans or explicitly
recorded denim expands indigo-blue, medium/light blue, near-black, dark/medium
gray and ecru-like tones. Recorded leather/suede adds espresso, warm brown,
tan, near-black and deep burgundy shades. A known incompatible material does
not enable denim-specific references. An appearance label does not establish
fiber, wash, dyeing process, SKU or exact colorway. A small chromatic-direction
guard avoids opposing color families merely sharing similar lightness. Neutral
alternatives remain possible. The palette and canonical keys remain unchanged.

Up to three distinct plausible families with visible reference-shade swatches.
Only a separated sufficiently close non-mixed match receives a visual
"Closest match" cue; ties, distant colors and mixed patches abstain from this
cue. No numerical confidence or automatic color assignment.

Both approved plain and learned transparent cutouts support local tone review.
After Apply, one bounded pixel-profile pass proposes the dominant visible tone
on the intake form if there is adequate coverage and no strong competing tone.
Opaque, empty or distant input does not receive global recommendations;
distant pixel bins count separately rather than inflating a near family's
coverage. Multiple visible tones remain available through the sampler. Results
appear directly below the preview; manual tapping, range marker, full palette
and explicit confirmation remain. Context and exact approved view identity
bind the disposable draft suggestion. Replacement, original restore, color
confirmation and category changes remove it. Changed details invalidate the
old context. The existing color does not change without a user's selection.
Only the confirmed canonical family is saved, via the existing formRecord
projection; no profile, wash label, new schema, photo, or mapping is serialized.
No API or external transfer.

## Verification and limitations

- Both owner-reported hexadecimal samples now prefer Denim first in general
  and denim context, no Forest suggestion. Ordinary navy sample stays Navy
  first. Exact palette anchors, contextual dark/light/black/gray denim and
  leather shades, distant/mixed/tied samples, and incompatible material tested.
- Synthetic transparent monochrome, contrasted accents, balanced multi-color,
  distant-majority and opaque fixtures test automatic review/abstention and
  verify exact pixel preservation. Actual UI-action VM tests check separate
  recommendation and selection states, compact manual fallback, stale evidence,
  and original and derivative identity through explicit confirmation.
- Prior hosted CI run 50727713052 failed; local source suite and build recorded
  in CHANGELOG. Native assertions staged for plain and learned cutout review;
  browser/model assets unavailable. Native browser, real garment color
  accuracy, wash classification, calibration and actual iPhone acceptance
  **not run**. The original photo-availability incident remains P0.

## Next

Continue with garment-attribute suggestions and compact confirmation. Avoid
claiming garment type from color, material from texture alone, back/side
construction, true fit, wash manufacturing process, or exact shoe model from a
single photograph. Separately evaluate a license-compatible free local model
with representative evidence and measure precision/abstention and correction
cost before deployment. A richer persistent appearance vocabulary for washes,
patterns and accent colors requires backward-compatible schema/backup and
historical snapshot review; not part of this increment.
