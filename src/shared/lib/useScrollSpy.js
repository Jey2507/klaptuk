import { useEffect, useState } from 'react'

/**
 * Returns the id of the section currently in view, for highlighting the nav.
 * A section counts as active when it crosses a line ~35% from the top.
 *
 * The header mounts before the page has rendered its sections (they wait for
 * data), so we keep looking for the elements for a few seconds.
 */
export function useScrollSpy(ids, enabled = true) {
  const [active, setActive] = useState(null)
  const key = ids.join(',')

  useEffect(() => {
    if (!enabled) return undefined
    let observer
    let timer
    let tries = 0

    const attach = () => {
      const elements = key
        .split(',')
        .map((id) => document.getElementById(id))
        .filter(Boolean)
      if (!elements.length) {
        if (tries++ < 50) timer = setTimeout(attach, 100)
        return
      }
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting)
          if (visible.length) setActive(visible[0].target.id)
        },
        { rootMargin: '-35% 0px -60% 0px' },
      )
      elements.forEach((el) => observer.observe(el))
    }

    attach()
    return () => {
      clearTimeout(timer)
      observer?.disconnect()
    }
  }, [key, enabled])

  return enabled ? active : null
}
