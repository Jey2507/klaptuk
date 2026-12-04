/**
 * Builds a CSS clip-path polygon that looks like torn paper.
 *
 * Horizontal positions are in %, so the shape stretches with the element.
 * Tear depth is in px, so it stays the same on small and large blocks.
 * The same seed always produces the same edge, which keeps SSR/HMR stable
 * and stops edges from "jumping" on re-render.
 */

function hashSeed(seed) {
  let h = 2166136261
  for (const ch of String(seed)) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rng(seed) {
  let a = hashSeed(seed)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (n) => Math.round(n * 100) / 100

function edgePoints(rand, depth, step = 1) {
  const pts = []
  let pos = 0
  while (pos < 100) {
    pts.push([round(pos), round(rand() * depth)])
    pos += (1.2 + rand() * 3.2) * step
  }
  pts.push([100, round(rand() * depth)])
  return pts
}

/**
 * @param {string} seed
 * @param {{ edges?: ('top'|'right'|'bottom'|'left')[], depth?: number, step?: number, sideDepth?: number, sideStep?: number }} [opts]
 *   step < 1 = finer, more ragged teeth (useful on wide blocks).
 *   sideDepth / sideStep override depth / step for the left and right edges.
 */
export function tornClipPath(seed, { edges = ['top', 'bottom'], depth = 7, step = 1, sideDepth = depth, sideStep = step } = {}) {
  const rand = rng(seed)
  const has = (e) => edges.includes(e)
  const points = []

  // Top edge, left to right.
  if (has('top')) for (const [p, d] of edgePoints(rand, depth, step)) points.push(`${p}% ${d}px`)
  else points.push('0% 0px', '100% 0px')

  // Right edge, top to bottom.
  if (has('right'))
    for (const [p, d] of edgePoints(rand, sideDepth, sideStep)) points.push(`calc(100% - ${d}px) ${p}%`)

  // Bottom edge, right to left.
  if (has('bottom'))
    for (const [p, d] of edgePoints(rand, depth, step)) points.push(`${round(100 - p)}% calc(100% - ${d}px)`)
  else points.push('100% 100%', '0% 100%')

  // Left edge, bottom to top.
  if (has('left'))
    for (const [p, d] of edgePoints(rand, sideDepth, sideStep)) points.push(`${d}px ${round(100 - p)}%`)

  return `polygon(${points.join(', ')})`
}
