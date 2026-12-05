import { cn } from '@/shared/lib/cn'

/**
 * A quiet echo of the hero backdrop for a few sections: one soft glow (flag blue or warm gold)
 * plus a faint dot grid, both masked so nothing has a visible edge. Clipped by its own layer,
 * so the section itself keeps `overflow: visible` (sticky children still work).
 * `side` puts the glow behind the left or right half of the content, `center` makes a wide halo behind a card.
 */
const TINT = {
  blue: 'bg-[radial-gradient(closest-side,rgb(46_98_196/0.16),transparent)]',
  gold: 'bg-[radial-gradient(closest-side,rgb(242_176_64/0.09),transparent)]',
}
const CENTER_TINT = {
  blue: 'bg-[radial-gradient(closest-side,rgb(46_98_196/0.3),rgb(46_98_196/0.12)_60%,transparent)]',
  gold: 'bg-[radial-gradient(closest-side,rgb(242_176_64/0.18),rgb(242_176_64/0.07)_60%,transparent)]',
}

export function SectionGlow({ tint = 'blue', side = 'left', grid = false }) {
  return (
    // Faded at the top and bottom, so a glow taller than a short section never shows a hard cut at the dividers.
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]"
    >
      <div className="relative mx-auto h-full max-w-6xl">
        <div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 rounded-full',
            // Wider than the card it sits behind, so the halo actually shows on both sides of it.
            side === 'center' ? 'left-1/2 h-[34rem] w-[110rem] -translate-x-1/2' : 'size-[40rem]',
            side === 'left' && '-left-64',
            side === 'right' && '-right-64',
            // The center halo is mostly hidden by the card, so what peeks out needs a stronger tint.
            side === 'center' ? CENTER_TINT[tint] : TINT[tint],
          )}
        />
      </div>
      {grid && (
        <div className="absolute inset-0 bg-[radial-gradient(rgb(236_234_228/0.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_50%_60%_at_50%_50%,#000,transparent)]" />
      )}
    </div>
  )
}
