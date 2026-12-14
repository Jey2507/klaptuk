import { useMemo, useSyncExternalStore } from 'react'

/** Tailwind's default breakpoints, in px. */
const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 }

/**
 * Current column count of a responsive grid, mirroring its Tailwind classes.
 * `columns` = { base, sm?, md?, lg?, xl? }, e.g. { base: 1, md: 2, xl: 3 } for `md:grid-cols-2 xl:grid-cols-3`.
 * Lets collapsed lists show whole rows only.
 */
export function useGridColumns(columns) {
  // Pass a module-level constant: a new object every render would resubscribe every render.
  const { subscribe, getSnapshot } = useMemo(() => createStore(columns), [columns])
  return useSyncExternalStore(subscribe, getSnapshot, () => columns.base ?? 1)
}

function createStore(columns) {
  const queries = Object.keys(BREAKPOINTS)
    .filter((bp) => columns[bp])
    .map((bp) => [`(min-width: ${BREAKPOINTS[bp]}px)`, columns[bp]])

  const getSnapshot = () => {
    let count = columns.base ?? 1
    for (const [query, value] of queries) if (window.matchMedia(query).matches) count = value
    return count
  }

  const subscribe = (onChange) => {
    const lists = queries.map(([query]) => window.matchMedia(query))
    lists.forEach((list) => list.addEventListener('change', onChange))
    return () => lists.forEach((list) => list.removeEventListener('change', onChange))
  }

  return { subscribe, getSnapshot }
}

/** At least `min` items, rounded up to whole rows of `cols` (never more than the list has). */
export const fillRows = (total, min, cols) => Math.min(total, Math.ceil(min / cols) * cols)
