import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { TeamCard } from './TeamCard'

const COVER_COUNT = 12

/**
 * Klaptuk's own work per team: voiced projects, poster versions (via the poster's project)
 * and the newest covers, which fill the big card.
 */
function countByTeam(teams, projects, posters) {
  const projectTeams = Object.fromEntries(projects.map((p) => [p.id, p.teams ?? []]))
  return Object.fromEntries(
    teams.map((team) => [
      team.id,
      {
        projects: projects.filter((p) => p.teams?.includes(team.id)).length,
        covers: projects
          .filter((p) => p.teams?.includes(team.id) && p.cover?.url)
          .sort((a, b) => b.yearFrom - a.yearFrom || (a.order ?? 0) - (b.order ?? 0))
          .slice(0, COVER_COUNT),
        posters: posters
          .filter((p) => projectTeams[p.projectId]?.includes(team.id))
          .reduce((sum, p) => sum + (p.count ?? 1), 0),
      },
    ]),
  )
}

/**
 * The team with the most projects gets the big card on the left,
 * the rest stack on the right, so card sizes follow the real weight of each team.
 */
export function TeamsSection({ teams, projects = [], posters = [] }) {
  const { t } = useTranslation()
  const stats = useMemo(() => countByTeam(teams, projects, posters), [teams, projects, posters])
  const [main, ...rest] = useMemo(
    () => [...teams].sort((a, b) => stats[b.id].projects - stats[a.id].projects || (a.order ?? 0) - (b.order ?? 0)),
    [teams, stats],
  )

  return (
    <Section id="teams">
      <SectionHeading eyebrow={t('teams.eyebrow')} title={t('teams.title')} />
      {main && (
        <ul className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_1fr]" style={{ gridTemplateRows: `repeat(${Math.max(rest.length, 1)}, auto)` }}>
          <li className="lg:row-span-full">
            <TeamCard team={main} stats={stats[main.id]} featured />
          </li>
          {rest.map((team) => (
            <li key={team.id} className="lg:col-start-2">
              <TeamCard team={team} stats={stats[team.id]} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
