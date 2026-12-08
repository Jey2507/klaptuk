import { useState } from 'react'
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
 * The logo's own torn paper outline is shown as is.
 *
 * Easter egg (Klaptuk's idea): each hover tilts the paper the other way (right, left, right...),
 * and every 10th hover turns it upside down; the next 10 turn it back.
 */
const FLIP_EVERY = 10
const TILT = 3

export function BrandMark({ size = 'md', className, alt = 'Клаптик' }) {
  const s = SIZES[size]
  const [hovers, setHovers] = useState(0)
  const [hovered, setHovered] = useState(false)
  const upsideDown = Math.floor(hovers / FLIP_EVERY) % 2 === 1
  // The hover that flips it shows the flip alone, no tilt on top.
  const flipping = hovers > 0 && hovers % FLIP_EVERY === 0
  const tilt = hovered && !flipping ? (hovers % 2 === 1 ? TILT : -TILT) : 0
  const rotation = (upsideDown ? 180 : 0) + tilt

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
        onPointerEnter={() => {
          setHovers((n) => n + 1)
          setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
        style={{ rotate: `${rotation}deg` }}
        className={cn(
          'relative inline-block drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)] transition-transform',
          // The flip overshoots a little, like a flicked sheet of paper.
          flipping ? 'duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : 'duration-500 ease-(--ease-soft)',
        )}
      >
        <img src="/brand/logo-mark.webp" alt={alt} width="480" height="229" className={cn('relative block w-auto', s.img)} />
      </span>
    </span>
  )
}
