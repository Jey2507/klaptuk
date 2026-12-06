import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { Reveal } from '@/shared/ui/Reveal'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { workStats } from '../lib/team-stats'
import { ExternalLinks } from './ExternalLinks'
import { TeamLogo } from './TeamLogo'
import { Img } from '@/shared/ui/Img'
import { InlineText } from '@/shared/ui/InlineText'

/**
 * Klaptuk's main team, right after the showreel. Data: profile.clan = { title, teamIds }.
 * The first team's description is the team's own quote, its `story` is Klaptuk's part;
 * every listed team (Kaizoku + Tortuga) gets a row with its logo, links and a filtered link.
 */
export function ClanSection({ clan, teams = [], projects = [], posters = [] }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const clanTeams = useMemo(
    () => (clan?.teamIds ?? []).map((id) => teams.find((team) => team.id === id)).filter(Boolean),
    [clan, teams],
  )
  const stats = useMemo(() => workStats(clan?.teamIds ?? [], projects, posters, 4), [clan, projects, posters])

  const [main] = clanTeams
  if (!main) return null

  return (
    <Section id="clan" glow={{ tint: 'blue', side: 'left' }}>
      <SectionHeading eyebrow={t('clan.eyebrow')} title={pick(clan.title)} />

      {/* The quote comes in from the left, the stats card from the right. */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <Reveal variant="left">
          {main.description && (
            <blockquote className="border-l-2 border-gold-400 pl-5 text-lg leading-relaxed text-pretty text-bone/90">
              {pick(main.description)}
            </blockquote>
          )}
          {main.story && <p className="mt-6 max-w-[65ch] leading-relaxed text-pretty text-bone/80"><InlineText text={pick(main.story)} /></p>}
        </Reveal>

        {/* Klaptuk's own part in the clan and the newest covers. */}
        <Reveal variant="right" delay={120} className="self-start">
          <div className="surface flex flex-col gap-6 rounded-lg border border-ink-700 bg-ink-900 p-6 sm:p-8">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              {main.since && <Stat value={main.since} label={t('clan.since')} />}
              {stats.projects > 0 && <Stat value={stats.projects} label={t('clan.projects', { count: stats.projects })} />}
              {stats.characters > 0 && <Stat value={stats.characters} label={t('clan.characters', { count: stats.characters })} />}
              {stats.posters > 0 && <Stat value={stats.posters} label={t('clan.posters', { count: stats.posters })} />}
            </dl>
            {stats.covers.length > 0 && (
              <Link to="/#voice" aria-label={t('teams.showWorks')} className="group/covers grid grid-cols-4 gap-2 border-t border-ink-700 pt-6">
                {stats.covers.map((project) => (
                  <Img
                    key={project.id}
                    src={project.cover.url}
                    alt={pick(project.title)}
                    title={pick(project.title)}
                    loading="lazy"
                    className="aspect-[2/3] w-full rounded-sm object-cover opacity-80 transition-opacity duration-300 group-hover/covers:opacity-100"
                  />
                ))}
              </Link>
            )}
          </div>
        </Reveal>
      </div>

      {/*
        The clan's teams on the same grid as the row above: the right card lines up with the stats card,
        the left one stretches over the wide column gap (gap-14 minus gap-5 = 2.25rem) up to the normal gap.
        They rise one after another.
      */}
      <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        {clanTeams.map((team, i) => (
          <Reveal as="li" key={team.id} delay={i * 120} className={i === 0 ? 'lg:-mr-9' : undefined}>
            <ClanTeamRow team={team} />
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}

function Stat({ value, label }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-sm text-muted">{label}</dt>
      <dd className="text-3xl font-bold text-gold-400">{value}</dd>
    </div>
  )
}

/** Logo, name, role, links and "see the work" (voice tab filtered by this team). */
function ClanTeamRow({ team }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const name = pick(team.name)

  return (
    // Half of the section: name on top, then buttons with "see the work" on the right, aligned at the bottom.
    <div className="surface flex h-full flex-col gap-5 rounded-lg border border-ink-700 bg-ink-900 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <TeamLogo team={team} name={name} className="size-14 text-xl" />
        <div className="min-w-0">
          <p className="font-bold">{name}</p>
          {team.role && <p className="text-sm text-muted">{pick(team.role)}</p>}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3">
        <ExternalLinks links={team.links ?? []} />
        <Link
          to="/#voice"
          state={{ team: team.id }}
          className="group/link ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400 transition-colors duration-200 hover:text-gold-300"
        >
          {t('teams.showWorks')}
          <Icon name="arrowRight" className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )
}
