import { matchesTypes } from '@/shared/lib/type-groups'

/** "2024", "2024–2025" or "2023 – present". */
// Cover sources Klaptuk set himself in the admin (upload, pasted link, picked poster), as opposed to imported ones.
const MANUAL_COVER = new Set(['upload', 'url', 'poster'])

/**
 * The card background: a cover Klaptuk set by hand wins, then his poster version, then an imported cover.
 * `coverUrl` overrides `project.cover.url` (the admin passes a local preview of a not yet uploaded file).
 */
export function cardImage(project, posterUrl, coverUrl = project.cover?.url) {
  const cover = project.cover
  const manual = cover && (cover.file || MANUAL_COVER.has(cover.source))
  return (manual && coverUrl) || posterUrl || coverUrl || null
}

export function formatYears({ yearFrom, yearTo }, ongoingLabel) {
  if (yearTo === null) return `${yearFrom} – ${ongoingLabel}`
  if (yearTo === yearFrom) return String(yearFrom)
  return `${yearFrom}–${yearTo}`
}

/** Hover hint for a lead role ("Головний герой", "Оповідач", ...), null for other roles. */
export function leadHint(role, t) {
  if (!role.lead) return null
  const label = t(`roles.${role.kind}`, { defaultValue: t("roles.lead") })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** The role to show first: a lead role if there is one. */
export function signatureRole(project) {
  return project.roles.find((r) => r.lead) ?? project.roles[0] ?? null
}

const text = (field) => [field?.uk, field?.en].filter(Boolean).join(' ').toLowerCase()

/** `types`: the item types of the active format group (see shared/lib/type-groups), null = any format. */
export function filterProjects(projects, { query = '', team = '', types = null, leadOnly = false }) {
  const q = query.trim().toLowerCase()
  return projects.filter((p) => {
    if (team && !p.teams.includes(team)) return false
    if (!matchesTypes(p, types)) return false
    if (leadOnly && !p.roles.some((r) => r.lead)) return false
    if (q) {
      const haystack = [text(p.title), ...p.roles.map((r) => text(r.name))].join(' ')
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

/** Groups projects by start year, newest first. */
export function groupByYear(projects) {
  const groups = new Map()
  for (const p of projects) {
    if (!groups.has(p.yearFrom)) groups.set(p.yearFrom, [])
    groups.get(p.yearFrom).push(p)
  }
  return [...groups.entries()].sort(([a], [b]) => b - a)
}
