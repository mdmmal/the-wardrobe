# Crop-local smart foreground — source correction (December 20, 2026)

## Reproduction and decision

The owner reported that selecting one garment from an existing outfit image then invoking Smart background removal processed the entire picture. The previous shipped preview module explicitly rasterized the full rotated original into the 320×320 model tensor; both learned crop and cutout ignored existing trim, and cutout reset stored trim to zero. A failing-first synthetic test supplied an asymmetric cropped region containing one garment-shaped color patch and an excluded second color outside it. The old implementation included 52,356 outside-region pixels in the first model input.

The P0 storage/device issue (docs/86, 88) is still the release blocker. This source correction is independent of that unresolved incident and does not authorize another owner intake session.

## Change

The same selected rectangle in rotated-original coordinates now determines both the fixed-size model raster and original-aspect bounded preview/review raster. No full-sized intermediate canvas. The inferred bounds are relative to that rectangle; the proposed local trims compose into absolute rotated-original percent trims, rounding outward to retain margins, never expanding selected bounds or exceeding valid geometry. Reject unrepresentable and already-tight proposals. With zero trim, the normal full-photo path remains.

Learned cutout retains the selected edges and turn as provenance alongside its independent PNG. Keeping the background restores the previous framing, unchanged original and previous accepted derivative remain separate, and the review gate still precedes save. Existing saved prepared images and record/backup formats are unchanged. The same pinned model and conservative mask assessment are used; this change does not claim better segmentation itself, paired-shoe confidence, color recognition or complete editor redesign.

## Verification and gates

- Failing-first reproduction above, followed by actual shipped preview-module test using synthetic @napi-rs/canvas raster and injected masks. Checks asymmetric rotation and normalized mask bounds in all four orientations, exclusion of outside pixels, retained target and pink removed-region alignment, bounded proposal and unchanged source PNG bytes. Zero-trim proposal compatibility and invalid/tight geometry refusal verified.
- Learned record test now checks nonzero rotated crop metadata, exact original/derivative bytes through JSON and compact backups, existing protected marker and history behavior.
- Full default source suite 36/36 commands, 145 PASS lines. Native optional-model test extended to trim, remove, undo, re-cut and save with exact selected geometry; NOT RUN. The current workspace lacks browser executable and pinned optional model/runtime files. Previous main CI run 50714038367 failed all three jobs, step detail unavailable. Browser/WebKit, exact v6 upgrade, on-device speed/accuracy, difficult garment/paired-item recognition, and physical photo recovery remain unverified.
- No private photos in source; repository remains public, owner-only deployment unchanged. No paid APIs or external transmission. Next: execute exact model-enabled native release/upgrade and diagnostic in a capable environment, preserve existing backups, obtain owner authorization before any device update, then validate real intake and advance automatic mask quality and mandatory guided capture per docs/87.
