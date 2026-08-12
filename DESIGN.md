# Following Audit design contract

## Product read

This is a trust-first operational tool, not a marketing dashboard. The interface should feel calm, compact, and explicit about state. Visual hierarchy serves safety: current workflow state first, scanned data second, destructive controls last.

## Dials

- Variance: 4/10
- Motion: 2/10
- Density: 7/10

## Visual system

- Near-black canvas with a four-step neutral surface ladder.
- Lavender is reserved for primary action, focus, and active workflow state.
- Green, amber, and red are semantic only.
- Hairline borders carry depth; large shadows are reserved for modal separation.
- System sans typography with compact metrics and strong numeric alignment.
- Corners remain 6–13px except semantic count pills.

## Signature interaction

The workflow rail makes state transitions visible at all times. It is the product-specific anchor and replaces decorative charts or fabricated dashboard metrics.

## Interaction rules

- Every action uses a semantic button or form control.
- Scan can pause, resume, or stop; unfollow can stop after the current request.
- Unknown relationships explicitly say “protected.”
- Destructive action lives in a red-tinted boundary, requires a recomputed queue, modal review, and checkbox acknowledgment.
- Focus is visible and reduced-motion preferences disable nonessential animation.

## Responsive rules

- Desktop uses a persistent workflow sidebar and wide account rows.
- Tablet moves the workflow to a horizontal rail.
- Mobile preserves identity, relationship, whitelist action, selection count, and destructive confirmation without horizontal clipping.

## Anti-patterns

No glass cards, gradients, fake charts, fake account telemetry, decorative labels, pill buttons, or generic three-card layouts. Preview accounts must remain clearly synthetic and localhost-only.

## Public launcher landing

The launcher extends the same dark surface ladder into a calmer marketing page. Its signature interaction is a stateful code-launch strip, paired with a real product capture rather than a fabricated dashboard. The page explains self-XSS risk plainly and never hides the source behind the copy action.
