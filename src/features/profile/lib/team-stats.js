const COVER_COUNT = 12

/**
 * Klaptuk's own work for a group of teams: voiced projects, poster versions
 * (via the poster's project) and the newest covers.
 */
export function workStats(teamIds, projects, posters, coverCount = COVER_COUNT) {
  const ids = new Set(teamIds)
  const inGroup = (teams) => (teams ?? []).some((id) => ids.has(id))
  const groupProjects = projects.filter((p) => inGroup(p.teams))
  const projectIds = new Set(groupProjects.map((p) => p.id))
  return {
    projects: groupProjects.length,
    characters: groupProjects.reduce((sum, p) => sum + (p.roles?.length ?? 0), 0),
    leadRoles: groupProjects.reduce((sum, p) => sum + (p.roles ?? []).filter((r) => r.lead).length, 0),
    covers: groupProjects
      .filter((p) => p.cover?.url)
      .sort((a, b) => b.yearFrom - a.yearFrom || (a.order ?? 0) - (b.order ?? 0))
      .slice(0, coverCount),
    posters: posters.filter((p) => projectIds.has(p.projectId)).reduce((sum, p) => sum + (p.count ?? 1), 0),
  }
}
