# Following Audit design contract

## Product read

This is a trust-first operational tool, not a marketing dashboard. The interface should feel calm, compact, and explicit about state. Visual hierarchy serves safety: current workflow state first, scanned data second, destructive controls last.

## Dials

- Variance: 4/10
- Motion: 2/10
- Density: 7/10

## Visual system

- Cool off-white canvas with a pale gray/lavender surface ladder and restrained directional gradients.
- Lavender is reserved for primary action, focus, and active workflow state.
- Green, amber, and red are semantic only.
- Hairline borders carry depth; tinted shadows separate the progress panel and modals.
- Plus Jakarta Sans Variable is bundled locally for a warmer, more characterful voice while preserving compact metrics and strong numeric alignment.
- Corners remain 6-13px except semantic count pills.

## Signature interaction

The workflow rail makes state transitions visible at all times. It is the product-specific anchor and replaces decorative charts or fabricated dashboard metrics.

## Interaction rules

- Every action uses a semantic button or form control.
- Scan can pause, resume, or stop; unfollow can stop after the current request.
- Unknown relationships explicitly say “protected.”
- Destructive action lives in a red-tinted boundary, requires a recomputed queue, modal review, and checkbox acknowledgment.
- Focus is visible and reduced-motion preferences disable nonessential animation.

## Responsive rules

- Desktop uses a persistent workflow sidebar and wide account rows with 54px profile photos.
- Tablet moves the workflow to a horizontal rail.
- Mobile preserves identity, relationship, whitelist action, selection count, and destructive confirmation without horizontal clipping.

## Anti-patterns

No glass cards, fake charts, fake account telemetry, decorative labels, pill buttons, or generic three-card layouts. Gradients stay low-contrast and structural rather than decorative. Preview accounts and their generated avatar sprite remain clearly synthetic and localhost-only.

## Public launcher landing

The launcher extends the same cool light surface ladder into a calmer marketing page. Its signature interaction is a stateful code-launch strip inside a four-part beginner path, paired with a real product capture rather than a fabricated dashboard. The page explains the browser console in plain language, shows Mac and Windows shortcuts, explains self-XSS risk, and never hides the source behind the copy action.

The landing detects Turkish browser preferences and otherwise defaults to English. A persistent TR/EN control lets visitors override the automatic choice, and the selection is remembered locally. Translation includes metadata, image alternatives, control labels, dynamic copy states, and navigation landmarks.

Profile identity is a direct link to the matching Instagram profile. The photo and username share one focusable target; account selection remains a separate checkbox so navigation cannot accidentally change the destructive queue.
