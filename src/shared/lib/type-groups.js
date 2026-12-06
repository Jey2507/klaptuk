/** Key of the group that collects rare formats and items without a format. */
export const OTHER_GROUP = 'other'

/**
 * Format filter groups (voice work and posters), sorted by size, "Other" last.
 * Formats with fewer than `minSize` items collapse into "Other", but only when there are
 * at least two of them (one rare format keeps its own name). Items without a format always go to "Other".
 * `weight` lets posters count versions (images) instead of entries.
 * Returns [{ key, types, count }], where `types` are the item types the group matches.
 */
export function buildTypeGroups(items, { weight = () => 1, minSize = 3 } = {}) {
  const counts = new Map()
  for (const item of items) {
    const type = item.type || null
    counts.set(type, (counts.get(type) ?? 0) + weight(item))
  }

  const rare = [...counts].filter(([key, n]) => key && n < minSize).map(([key]) => key)
  const other = rare.length > 1 ? rare : []
  if (counts.has(null)) other.push(null)

  const groups = [...counts]
    .filter(([key]) => !other.includes(key))
    .map(([key, count]) => ({ key, types: [key], count }))
    .sort((a, b) => b.count - a.count)

  if (other.length) {
    groups.push({ key: OTHER_GROUP, types: other, count: other.reduce((sum, key) => sum + counts.get(key), 0) })
  }
  return groups
}

/** Whether an item's type belongs to `types` (from a group); no group = everything matches. */
export function matchesTypes(item, types) {
  return !types || types.includes(item.type || null)
}
