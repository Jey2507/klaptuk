import { cn } from '@/shared/lib/cn'
import { Scrap } from './Scrap'

const SIZES = {
  md: { box: 'h-12 w-28', img: 'h-9', depth: 3, back: 'inset-x-[6%] inset-y-[4%]' },
  // Smaller, shadowless back scrap so it reads as a subtle frame, not a second sheet of paper.
  xl: { box: 'h-36 w-[19rem] sm:h-44 sm:w-[23rem]', img: 'h-28 sm:h-36', depth: 5, back: 'inset-x-[12%] inset-y-[12%]' },
}

/**
 * The handwritten "Клаптик" paper from Klaptuk's logo (cut out of the flag),
 * laid on a second, darker torn scrap. Used as the big name in the hero.
 *
 * The logo's own torn paper outline is shown as is. On hover it tilts slightly to the right.
 */
export function BrandMark({ size = 'md', className, alt = 'Клаптик' }) {
  const s = SIZES[size]

  return (
    <span className={cn('relative inline-flex items-center justify-center', s.box, className)}>
      <Scrap
        seed={`brand-back-${size}`}
        tone="stone"
        edges={['top', 'right', 'bottom', 'left']}
        depth={s.depth}
        tilt={-5}
        shadow={false}
        className={cn('absolute! opacity-80', s.back)}
      />
      <span
        className="relative inline-block rotate-0 drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-(--ease-soft) hover:rotate-3"
      >
        <img src="/brand/logo-mark.webp" alt={alt} width="480" height="229" className={cn('relative block w-auto', s.img)} />
      </span>
    </span>
  )
}
