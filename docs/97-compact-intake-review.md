# Phase 2 — compact garment intake review

December 22, 2026. Source candidate; no deployment.

## Interaction decision

Keep the existing category-first camera/import path and preparation editor.
Once a photo is present, replace the category chip bank with a native
category select, group a contained preview with primary preparation,
framing, and original-photo actions, and place guided retake and replacement
under a single Photo options disclosure. The existing mandatory quality
assessment and refusal/explicit uncertainty review remain outside the
disclosure. Failed replacement does not discard the previous draft.

The ordinary review order is photo and quality → named piece → color →
suggested detail and garment type. Show the ranked photo-color review when
available; once a photo has a confirmed color and no current suggestions,
show the selected swatch with Change color and the photo sampler, without
repeating the entire palette. Show garment detail hints only when available.
Display confirmed sleeves, fit, occasions and selected reference in the
compact optional summary; expose the existing editable attributes,
reference browsing and explicit mannequin confirmation in that disclosure.
An edit begins with the detail disclosure closed; it never changes stored
metadata just by opening or closing. Confirming a sleeve hint does not
automatically expand the advanced fields.

Keep Save piece / Save & add another (or Save changes) in a reserved
flex row outside the scrolling form, with an explanation when a required
field or quality review is missing. It is inert alongside the other
background controls when a modal is open. The row occupies layout space,
not an absolute overlay over fields. The original save guard, busy state,
storage readiness, conflict recovery, draft cancellation and photo
validation remain authoritative. The CSS adapts at narrow widths and
bounds the footer at increased text size. Large text, long metadata,
and uncertain quality can still require scrolling; no one-screen
physical-phone acceptance claim.

Source-only visual/focus and form-action checks, plus native scenario changes
to drive the actual category select, open collapsed controls, check a fixed
save row and ensure it does not obscure scrolling fields. No image,
metadata, history, schema, matching or art storage changes. No API cost.
Current native browser, iPhone and real photo testing remain outstanding.
The owner photo availability incident is still P0 and publication is blocked.
