# Assisted reference matching — source checkpoint
December 19, 2026 • Application main • Source tested; native browser and owner unverified.

Starting main: 423623308ba06c9a2088787e2c1940cf1fdc71df. The preceding documentation-only checkpoint and docs/39, 47–52 define the continuation.

## Implemented
In Add/Edit Piece, **Suggest references** opens an optional review sheet showing up to three existing catalog designs with explicit reasons. Confirm a type and optionally cut, construction, material and model. The pure catalog function excludes recorded conflicts, requires corroborating shape/construction/material evidence or an explicitly recorded exact model, ranks by exact model then structural matches then primary palette. Color alone cannot establish shape or model; missing catalog attributes are not evidence, and the sheet discloses unverified details. Named footwear matches the recorded model name with conservative whitespace/case/hyphen normalization, not color or guessed aliases. No semantic photo recognition, probabilities, alternate fabricated art or exact colorway claims.

Nothing is selected until the owner taps a reference. The existing manual reference browser and skip remain accessible; manual selection can deliberately select a comparable design even when the assistant abstains. The existing reference confirmation and invalidation path is reused, so select/change/clear does not enable a mannequin mapping, change the original/derivative photo, or rewrite existing look snapshots. No schema or storage change; sample and owned workspaces stay separate.

## Verification
- Reconstructed pinned GitHub source plus hash-verified original binary assets (direct git clone lacked credentials); built the historical reference bundles locally. Baseline full npm test passed.
- Added deterministic reference tests for known and ambiguous metadata, type-only and color-only refusal, conflicts, material and construction, exact model vs missing/partial model, palette mismatch and three-result cap. Action regression exercises nonmutating suggestion, cancel, explicit selection, no art mapping, then edit invalidation and retained original bytes. Existing photo-preparation/backup, historical state, sample isolation and eight prepared mannequin cases pass in the full npm test after changes.
- Catalog actual-browser QA script extended with suggestion action and manual browse fallback. Browser command attempted: NOT RUN (Playwright Chromium executable missing at /home/agent/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome; system wrapper has no underlying Chromium). No secure transport bypass, real owner photos, iPhone or visual/device test. Prior owner desktop pass docs/47 is for an older revision.
- Limitations: catalog metadata is incomplete and some reference crops are imperfect; valid matches may be declined. This is metadata-guided assistance, not image recognition, fit prediction or verified garment-equivalent art.

## Next assignment
Implement the session-local manually populated order planner per docs/52, beginning with pure retailer/variant/cost/constraint tests, then a contextual Shop UI; leave existing private Site v3 and art branch unchanged. Owner device/actual garment checks are deferred, not waived.
