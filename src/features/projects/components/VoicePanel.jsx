import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { buildTypeGroups, OTHER_GROUP } from '@/shared/lib/type-groups'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { YearMarker } from './YearMarker'
import { ShowMoreButton } from '@/shared/ui/ShowMoreButton'
import { filterProjects, groupByYear } from '../lib/project-utils'
import { ProjectFilters } from './ProjectFilters'
import { ProjectCard } from './ProjectCard'
import { ProjectTable } from './ProjectTable'
import { useViewMode } from '@/shared/lib/useViewMode'
import { fillRows, useGridColumns } from '@/shared/lib/useGridColumns'

// `group` is a format group key (shared/lib/type-groups); `team` is only set by "see the work" links.
const EMPTY_FILTERS = { query: '', team: '', group: '', leadOnly: false }
const COLLAPSED_COUNT = 8
// Mirrors the card grid classes below (md:grid-cols-2 xl:grid-cols-3).
const GRID_COLUMNS = { base: 1, md: 2, xl: 3 }

/** About `min` projects, but every year group shows whole rows (no half-empty last row). */
function collapseGroups(groups, min, cols) {
  const out = []
  let shown = 0
  for (const [year, items] of groups) {
    if (shown >= min) break
    const take = fillRows(items.length, min - shown, cols)
    out.push([year, items.slice(0, take)])
    shown += take
  }
  return out
}

/** Voice work list with filters. `onCollapse` lets the parent scroll back up. */
export function VoicePanel({ projects, posters = [], teams, onCollapse }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const location = useLocation()
  // A team card links here with router state { team }; WorksSection remounts this panel
  // for every such navigation, so reading it once on mount is enough.
  const [filters, setFilters] = useState(() => (location.state?.team ? { ...EMPTY_FILTERS, team: location.state.team } : EMPTY_FILTERS))
  const [expanded, setExpanded] = useState(false)
  const [view, setView] = useViewMode()
  const cols = useGridColumns(GRID_COLUMNS)

  const teamsById = useMemo(() => Object.fromEntries(teams.map((team) => [team.id, team])), [teams])
  // Klaptuk's own poster version for a project (first uploaded image), used as the row backdrop.
  const posterByProject = useMemo(() => {
    const map = {}
    for (const poster of posters) {
      const url = poster.images?.[0]?.url
      if (poster.projectId && url && !map[poster.projectId]) map[poster.projectId] = url
    }
    return map
  }, [posters])
  // Format chips count within the team that came from a team card, so the numbers match the list.
  const inTeam = useMemo(() => (filters.team ? projects.filter((p) => p.teams.includes(filters.team)) : projects), [projects, filters.team])
  const typeGroups = useMemo(() => buildTypeGroups(inTeam), [inTeam])
  const activeGroup = typeGroups.find((g) => g.key === filters.group)
  const filtered = useMemo(
    () => filterProjects(projects, { ...filters, types: activeGroup?.types ?? null }),
    [projects, filters, activeGroup],
  )
  const typeOptions = [
    { key: '', label: t('filters.all'), count: inTeam.length },
    ...typeGroups.map((g) => ({ key: g.key, label: g.key === OTHER_GROUP ? t('filters.other') : t(`types.${g.key}`), count: g.count })),
  ]

  // While filtering (or in the list view, which is for counting), show every match; otherwise collapse the long grid.
  const isFiltering = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS)
  const isList = view === 'list'
  const canCollapse = !isList && !isFiltering && filtered.length > COLLAPSED_COUNT
  const allGroups = groupByYear(filtered)
  const groups = canCollapse && !expanded ? collapseGroups(allGroups, COLLAPSED_COUNT, cols) : allGroups

  const toggle = () => {
    if (expanded) onCollapse?.()
    setExpanded((v) => !v)
  }

  return (
    <div>
      {/* The tab button already shows the total; the count only matters while filtering. */}
      {/* Team links scroll here (not to the section top), so the active filter is in view. */}
      <div id="voice-filters" className="scroll-mt-24">
        <ProjectFilters
          filters={filters}
          onChange={setFilters}
          teamName={filters.team ? pick(teamsById[filters.team]?.name) || filters.team : ''}
          typeOptions={typeOptions}
          group={activeGroup?.key ?? ''}
          count={filtered.length}
          showCount={isFiltering}
          view={view}
          onViewChange={setView}
        />
      </div>

      <AnimatedHeight>
        {groups.length === 0 ? (
          <p className="animate-fade-in py-16 text-center text-muted">{t('voice.empty')}</p>
        ) : isList ? (
          // Same year groups as the grid, newest first.
          <ProjectTable groups={groups} teamsById={teamsById} />
        ) : (
          <div className="mt-8 flex flex-col gap-10">
            {groups.map(([year, items]) => (
              <div key={year} className="relative">
                <YearMarker year={year} />
                {/* pr-6: room for the character scraps that stick out of the rightmost cards, hover scale included (AnimatedHeight clips). */}
                <ul className="grid items-start justify-items-center gap-x-8 gap-y-8 pr-6 md:grid-cols-2 md:justify-items-stretch xl:grid-cols-3">
                  {items.map((project, i) => (
                    <ProjectCard key={project.id} project={project} teamsById={teamsById} poster={posterByProject[project.id]} index={i} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </AnimatedHeight>

      {canCollapse && (
        <ShowMoreButton
          expanded={expanded}
          onToggle={toggle}
          moreLabel={t('voice.showAll', { count: filtered.length })}
          lessLabel={t('voice.showLess')}
        />
      )}
    </div>
  )
}
