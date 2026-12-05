import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { workStats } from '../lib/team-stats'
import { ExternalLinks } from './ExternalLinks'
import { LegalNote } from './LegalNote'
import { TeamLogo } from './TeamLogo'
import { Img } from '@/shared/ui/Img'

/**
 * "Beyond the clan": every team except the ones in #clan plus Klaptuk's own YouTube activity
 * (profile.activities), merged into one timeline, newest first. All chapters are open at once
 * (there are only a few); the year and status sit on the spine, sticky next to long cards on desktop.
 */
export function TeamsSection({ teams, projects = [], posters = [], excludeIds = [], activities = [] }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()

  const chapters = useMemo(() => {
    const fromTeams = teams
      .filter((team) => !excludeIds.includes(team.id))
      .map((team) => ({
        id: `team-${team.id}`,
        year: team.since,
        order: team.order ?? 0,
        team,
        status: team.status,
        eyebrow: t('teams.since', { year: team.since }),
        title: team.name,
        subtitle: team.role,
        quote: team.description,
        text: team.story,
        disclaimer: team.disclaimer,
        links: team.links ?? [],
        stats: workStats([team.id], projects, posters, 6),
      }))
    const fromActivities = activities.map((activity, i) => ({
      id: `activity-${activity.id}`,
      year: activity.year ?? Number(pick(activity.period)?.match(/\d{4}/)?.[0] ?? 0),
      order: 100 + i,
      status: activity.status,
      icon: 'youtube',
      eyebrow: pick(activity.period),
      title: activity.title,
      subtitle: t('teams.youtubeTitle'),
      text: activity.text,
      links: activity.links ?? [],
    }))
    return [...fromTeams, ...fromActivities].sort((a, b) => b.year - a.year || a.order - b.order)
  }, [teams, excludeIds, activities, projects, posters, t, pick])

  if (!chapters.length) return null

  return (
    <Section id="teams">
      <SectionHeading eyebrow={t('teams.eyebrow')} title={t('teams.title')} description={t('teams.text')} />

      {/* The spine fades out at the bottom; each chapter is a dot on it, lit gold while hovered. */}
      <ol
        aria-label={t('teams.timeline')}
        className="relative mt-12 flex flex-col gap-10 before:absolute before:top-5 before:bottom-0 before:left-[5px] before:w-px before:bg-linear-to-b before:from-ink-600 before:via-ink-700 before:to-transparent lg:gap-14"
      >
        {chapters.map((chapter) => (
          <li key={chapter.id} className="group relative grid gap-4 pl-8 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-10 lg:pl-10">
            <span
              aria-hidden="true"
              className="absolute top-4 left-0 size-[11px] rounded-full border-2 border-ink-500 bg-ink-950 transition-all duration-300 group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:shadow-[0_0_0_5px_rgb(242_201_76/0.15)]"
            />
            {/* The year stays next to a long card while it scrolls by. */}
            <div className="flex items-center gap-4 self-start lg:sticky lg:top-24 lg:flex-col lg:items-start lg:gap-3">
              <span
                className={cn(
                  // Stroke color is not in transition-colors, so it is listed explicitly to fade too.
                  'text-4xl leading-none font-extrabold tracking-tight tabular-nums [-webkit-text-stroke-width:1px] transition-[color,-webkit-text-stroke-color] duration-500 ease-(--ease-soft) sm:text-5xl',
                  'text-transparent [-webkit-text-stroke-color:var(--color-muted)] group-hover:text-gold-400 group-hover:[-webkit-text-stroke-color:var(--color-gold-400)]',
                )}
              >
                {chapter.year}
              </span>
              <StatusPill status={chapter.status} />
            </div>
            <ChapterPanel chapter={chapter} />
          </li>
        ))}
      </ol>
    </Section>
  )
}

function StatusPill({ status }) {
  const { t } = useTranslation()
  if (!status) return null
  const label = typeof status === 'string' ? t(`teams.status.${status}`) : null
  const live = status === 'active'
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', live ? 'text-gold-300' : 'text-muted')}>
      <span aria-hidden="true" className="relative flex size-2">
        {live && <span className="absolute inset-0 animate-ping rounded-full bg-gold-400/60" />}
        <span className={cn('relative size-2 rounded-full', live ? 'bg-gold-400' : 'border border-ink-500')} />
      </span>
      {label}
    </span>
  )
}

/** One chapter in full: the team's quote, Klaptuk's part, his work there and the links. */
function ChapterPanel({ chapter }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const { team, stats } = chapter
  const name = pick(chapter.title)

  return (
    <article className="relative flex flex-col gap-5 overflow-clip rounded-lg border border-ink-700 bg-ink-900 p-6 sm:p-8">
      <header className="relative flex items-center gap-4">
        {team ? (
          <TeamLogo team={team} name={name} className="size-16 text-2xl" />
        ) : (
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-md border border-ink-600 text-gold-400">
            <Icon name={chapter.icon} className="size-7" />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-gold-400 uppercase">{chapter.eyebrow}</p>
          <h3 className="mt-1 text-2xl leading-tight font-bold">{name}</h3>
          <p className="mt-0.5 text-sm text-muted">{pick(chapter.subtitle)}</p>
        </div>
      </header>

      {chapter.quote && (
        <blockquote className="relative border-l-2 border-gold-400 pl-5 leading-relaxed text-pretty text-bone/90">
          {pick(chapter.quote)}
        </blockquote>
      )}
      {chapter.text && <p className="relative text-[0.95rem] leading-relaxed text-pretty text-bone/80">{pick(chapter.text)}</p>}

      {stats && (stats.projects > 0 || stats.posters > 0) && (
        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink-700 pt-5">
          {stats.covers.length > 0 && (
            <Link to="/#voice" state={{ team: team.id }} aria-label={t('teams.showWorks')} className="group/covers flex gap-2">
              {stats.covers.map((project, i) => (
                <Img
                  key={project.id}
                  src={project.cover.url}
                  alt={pick(project.title)}
                  title={pick(project.title)}
                  loading="lazy"
                  style={{ rotate: `${i % 2 ? 2 : -2}deg` }}
                  className="h-20 w-auto rounded-sm object-cover shadow-lg shadow-black/40 transition-transform duration-300 group-hover/covers:rotate-0"
                />
              ))}
            </Link>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-bone">
            {stats.projects > 0 && <span>{t('works.voiceCount', { count: stats.projects })}</span>}
            {stats.posters > 0 && <span>{t('works.postersCount', { count: stats.posters })}</span>}
          </div>
          {stats.projects > 0 && (
            <Link
              to="/#voice"
              state={{ team: team.id }}
              className="group/link ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400 transition-colors duration-200 hover:text-gold-300"
            >
              {t('teams.showWorks')}
              <Icon name="arrowRight" className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          )}
        </div>
      )}

      {chapter.disclaimer && <LegalNote text={pick(chapter.disclaimer)} label={t('teams.legal')} />}
      {chapter.links.length > 0 && <ExternalLinks links={chapter.links} className="relative" />}
    </article>
  )
}
