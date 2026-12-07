import { useEffect, useRef } from 'react'

// Where the year rests while following the page: below the fixed header (h-16) with some air.
const TOP = 96
// Distance over which the year eases into and out of following, so its path bends instead of snapping.
const EASE = 120
// Scroll distance over which it glides from above the list to the left of it.
const SLIDE = 160
// Gap between the year and the grid once it sits on the left.
const GAP = 16

/** max(x, 0) with a rounded corner of width r (quadratic blend). */
function softFloor(x, r) {
  if (x <= -r) return 0
  if (x >= r) return x
  return ((x + r) * (x + r)) / (4 * r)
}

function smoothstep(t) {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/**
 * Year heading of a voice group. At rest it sits above the cards. From xl, once the group reaches
 * the top of the screen, the year follows the scroll and glides out to the left of the grid
 * (outside the container, so the list keeps its width), then rides along until its group ends.
 * Plain `sticky` would start and stop with a hard kink; here the offset is a soft clamp and the
 * sideways move a smoothstep, so the path curves. Parent must wrap the whole group.
 */
export function YearMarker({ year }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const group = el?.parentElement
    if (!el || !group) return undefined
    const wide = window.matchMedia('(min-width: 80rem)')
    let frame = 0

    const update = () => {
      frame = 0
      if (!wide.matches) {
        el.style.transform = ''
        return
      }
      const rect = group.getBoundingClientRect()
      const max = Math.max(0, rect.height - el.offsetHeight)
      const r = Math.min(EASE, max / 2)
      if (r <= 0) {
        el.style.transform = ''
        return
      }
      const x = TOP - rect.top
      const y = max - softFloor(max - softFloor(x, r), r)
      // The slide finishes before following starts (y leaves 0 at x = -r), so the year never
      // moves down over the cards: first out to the left, then along with the page.
      const dx = -(el.offsetWidth + GAP) * smoothstep((x + r + SLIDE) / SLIDE)
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    wide.addEventListener('change', schedule)
    // The group grows or shrinks with filters and "show all".
    const observer = new ResizeObserver(schedule)
    observer.observe(group)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      wide.removeEventListener('change', schedule)
      observer.disconnect()
    }
  }, [])

  return (
    <h3
      ref={ref}
      className="mb-4 w-fit text-2xl font-bold text-gold-400 tabular-nums will-change-transform"
    >
      {year}
    </h3>
  )
}
