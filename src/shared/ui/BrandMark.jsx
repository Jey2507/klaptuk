import { cn } from '@/shared/lib/cn'
import { Scrap } from './Scrap'

const SIZES = {
  md: { box: 'h-12 w-28', img: 'h-9', depth: 3, back: 'inset-x-[6%] inset-y-[4%]' },
  // Smaller, shadowless back scrap so it reads as a subtle frame, not a second sheet of paper.
  xl: { box: 'h-36 w-[19rem] sm:h-44 sm:w-[23rem]', img: 'h-28 sm:h-36', depth: 5, back: 'inset-x-[12%] inset-y-[12%]' },
}

/**
 * Outline of the torn paper in logo-mark.webp, traced from its alpha channel along 96 rays
 * from the center: [tornX, tornY, rectX, rectY] in %. "torn" sits a few px inside the paper,
 * "rect" is where the same ray meets the image box (the 4 rays nearest the corners are snapped to them). Same vertex count, so CSS can animate
 * clip-path between the two. Re-trace if the logo file changes.
 */
const OUTLINE = [[50,9.2,50,0],[51.3,9.7,51.6,0],[52.4,11,53.1,0],[53.7,11.5,54.7,0],[54.8,12.7,56.4,0],[55.8,14,58.1,0],[56.9,14.9,59.9,0],[58.3,14.8,61.8,0],[60.2,13.1,63.8,0],[61.9,12.6,65.9,0],[63.7,12.6,68.3,0],[66.1,11.6,70.9,0],[68.3,11.6,73.9,0],[70.9,11.6,77.2,0],[72.8,13.3,81.1,0],[74.8,15.3,85.7,0],[76.9,17.5,91.3,0],[79.8,19.2,98.4,0],[84.2,20.3,100,0],[87.3,23.5,100,14.4],[90.6,27.2,100,21.9],[92.5,32.3,100,29.2],[92.9,38.2,100,36.2],[94.1,43.9,100,43.1],[95.9,50,100,50],[97.2,56.5,100,56.9],[98.7,63.5,100,63.8],[98.5,70.2,100,70.8],[98.9,77.5,100,78.1],[98.7,84.7,100,85.6],[94.8,88.9,100,93.4],[89.4,90.8,100,100],[80.9,87.4,91.3,100],[77.9,89.1,85.7,100],[74.8,89.9,81.1,100],[72.6,91.6,77.2,100],[69,89.8,73.9,100],[66.8,90.2,70.9,100],[64.6,90,68.3,100],[62.6,89.6,65.9,100],[60.6,88.6,63.8,100],[59.1,88.6,61.8,100],[57.6,88.5,59.9,100],[56.2,88.2,58.1,100],[54.9,88.2,56.4,100],[53.6,88.1,54.7,100],[52.5,89.4,53.1,100],[51.3,90.3,51.6,100],[50,91.5,50,100],[48.7,91.2,48.4,100],[47.5,90.3,46.9,100],[46.2,90.3,45.3,100],[44.6,92,43.6,100],[43.3,91.1,41.9,100],[41.9,91.2,40.1,100],[40.4,90.9,38.2,100],[39,90.1,36.2,100],[37.8,88.3,34.1,100],[36.1,87.9,31.7,100],[34.5,87.1,29.1,100],[32.1,87.5,26.1,100],[26.9,92.5,22.8,100],[23.3,92.9,18.9,100],[15.3,98.6,14.3,100],[12,96,8.7,100],[9.4,92,0,100],[7.5,86.9,0,93.4],[6.3,81.1,0,85.6],[3.1,76.3,0,78.1],[1.1,70.4,0,70.8],[1.7,63.3,0,63.8],[1.9,56.6,0,56.9],[1.9,50,0,50],[1.5,43.3,0,43.1],[2.8,37,0,36.2],[3,30.4,0,29.2],[4,24.2,0,21.9],[4.6,17.7,0,14.4],[6.5,12.2,0,6.6],[7.9,6.4,0,0],[9.2,0.7,8.7,0],[23.3,12.6,14.3,0],[26.6,12.4,18.9,0],[30,13.3,22.8,0],[32.6,13.6,26.1,0],[33.7,11.1,29.1,0],[35,8.9,31.7,0],[36.9,8.8,34.1,0],[38.3,7.5,36.2,0],[39.7,6.3,38.2,0],[41.2,5.6,40.1,0],[42.8,5.8,41.9,0],[44.4,6.6,43.6,0],[45.7,4.8,45.3,0],[47.2,5.8,46.9,0],[48.7,8.4,48.4,0]]

const toPolygon = (ix, iy) => `polygon(${OUTLINE.map((p) => `${p[ix]}% ${p[iy]}%`).join(', ')})`
const SHEET_STYLE = { '--sheet-full': toPolygon(2, 3), '--sheet-torn': toPolygon(0, 1) }

/**
 * The handwritten "Клаптик" paper from Klaptuk's logo (cut out of the flag),
 * laid on a second, darker torn scrap. Used as the big name in the hero.
 *
 * At rest it looks like a whole, straight-edged, level sheet: a rectangle of the same paper under
 * the logo fills its torn gaps. On hover that rectangle's clip-path shrinks to the logo's own
 * outline, so the sheet "tears" into the real scrap, and the sheet tilts.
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
        className="group relative inline-block rotate-0 drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-(--ease-soft) hover:rotate-3"
        style={SHEET_STYLE}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[#f6f6f0] transition-[clip-path] duration-500 ease-(--ease-soft) [clip-path:var(--sheet-full)] group-hover:[clip-path:var(--sheet-torn)]"
        />
        <img src="/brand/logo-mark.webp" alt={alt} width="480" height="229" className={cn('relative block w-auto', s.img)} />
      </span>
    </span>
  )
}
