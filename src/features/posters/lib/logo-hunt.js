import { useCallback, useSyncExternalStore } from 'react'

/**
 * "Де лого?" mini-game: Klaptuk hides small Clan Kaizoku logos in some posters.
 *
 * Data: `poster.logoHunt = { level: easy|medium|hard, note: {uk,en} } | null` turns the game on;
 * `poster.images[i].logos = [{ x, y, r }]` are the hidden logos of version i, in percent of the image:
 * `x` of its width, `y` of its height, radius `r` of its width (so a circle stays round).
 * Progress (which logos a visitor found) is kept in localStorage, per poster and version.
 */

export const HUNT_LEVELS = ['easy', 'medium', 'hard']

/** Smallest hit radius on screen, so a tiny logo can still be tapped with a finger. */
const MIN_HIT_PX = 22

export const isHunt = (poster) => Boolean(poster?.logoHunt)

/** Logos of every version: `[[{x,y,r}], ...]`, same order as `poster.images`. */
export const huntLogos = (poster) => (poster?.images ?? []).map((image) => image.logos ?? [])

/**
 * Index of the logo under a tap, or -1. `point` is in percent of the image, `rect` its size on screen now
 * (zoom included), so the hit area follows the zoom and never shrinks below a finger.
 */
export function hitLogo(logos, point, rect) {
  let best = -1
  let bestDist = Infinity
  logos.forEach((logo, i) => {
    const dx = ((point.x - logo.x) / 100) * rect.width
    const dy = ((point.y - logo.y) / 100) * rect.height
    const d = Math.hypot(dx, dy)
    const radius = Math.max((logo.r / 100) * rect.width, MIN_HIT_PX)
    if (d <= radius && d < bestDist) {
      best = i
      bestDist = d
    }
  })
  return best
}

/* Progress store: { [posterId]: { [imageIndex]: [logoIndex, ...] } } in localStorage. */

const KEY = 'klaptuk:logo-hunt'
const listeners = new Set()
let cache = null

function read() {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    cache = {}
  }
  return cache
}

function write(next) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private mode or full storage: progress just lives until the tab closes.
  }
  listeners.forEach((fn) => fn())
}

const subscribe = (fn) => {
  listeners.add(fn)
  const onStorage = (e) => {
    if (e.key !== KEY) return
    cache = null
    fn()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY = {}

/**
 * Progress of one poster: `found[i]` = indexes of found logos in version i, plus totals and `find(i, j)`.
 * `done` = every marked logo was found (false when nothing is marked yet).
 */
export function useHuntProgress(poster) {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY)
  const id = poster?.id
  const found = (id && all[id]) || EMPTY
  const logos = huntLogos(poster)
  const total = logos.reduce((n, list) => n + list.length, 0)
  const foundCount = logos.reduce((n, list, i) => n + (found[i] ?? []).filter((j) => j < list.length).length, 0)

  const find = useCallback(
    (imageIndex, logoIndex) => {
      const current = read()
      const mine = current[id] ?? {}
      const list = mine[imageIndex] ?? []
      if (list.includes(logoIndex)) return false
      write({ ...current, [id]: { ...mine, [imageIndex]: [...list, logoIndex] } })
      return true
    },
    [id],
  )

  return {
    isFound: (imageIndex, logoIndex) => (found[imageIndex] ?? []).includes(logoIndex),
    foundIn: (imageIndex) => (found[imageIndex] ?? []).filter((j) => j < (logos[imageIndex]?.length ?? 0)).length,
    total,
    foundCount,
    done: total > 0 && foundCount >= total,
    find,
  }
}

/** Progress of every poster, `{ [posterId]: { [imageIndex]: [logoIndex, ...] } }`, re-rendering on change. */
export const useHuntStore = () => useSyncExternalStore(subscribe, read, () => EMPTY)

/**
 * The next version with logos still to find, as `{ poster, index }`, or null when everything is found.
 * Other versions of `current` come first, then the posters after it in `posters` order, wrapping around.
 * Without `current` the search starts at the first poster.
 */
export function nextHunt(posters, current, all) {
  if (!current) return nextHunt(posters.slice(1), posters[0], all)
  const i = posters.findIndex((p) => p.id === current.id)
  const order = [current, ...posters.slice(i + 1), ...posters.slice(0, Math.max(i, 0))]
  for (const poster of order) {
    if (!isHunt(poster)) continue
    const found = all[poster.id] ?? {}
    const index = huntLogos(poster).findIndex((list, k) => list.some((_, j) => !(found[k] ?? []).includes(j)))
    if (index >= 0) return { poster, index }
  }
  return null
}
