import { useState } from 'react'

const KEY = 'works-view'

const read = () => {
  try {
    return localStorage.getItem(KEY) === 'list' ? 'list' : 'grid'
  } catch {
    return 'grid'
  }
}

/**
 * "grid" or "list" for the works tabs. One choice for both tabs, remembered between visits
 * (Klaptuk switches to the list to count titles and expects it to stay).
 */
export function useViewMode() {
  const [mode, setMode] = useState(read)
  const set = (next) => {
    setMode(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Private mode: the choice just is not remembered.
    }
  }
  return [mode, set]
}
