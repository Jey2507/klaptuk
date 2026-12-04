import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { Scrap } from '@/shared/ui/Scrap'
import { ExternalLinks } from './ExternalLinks'

/**
 * One team Klaptuk works with. `stats` = his own work there (computed from data);
 * the link opens the voice tab filtered by this team. `featured` = the big card.
 */
export function TeamCard({ team, stats, featured = false }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const name = pick(team.name)
  const covers = featured ? (stats.covers ?? []) : []

  return (
    <article
      className={cn(
        'flex h-full flex-col gap-4 rounded-lg border border-ink-700 bg-ink-900',
        featured ? 'p-6 sm:p-8' : 'p-6',
      )}
    >
      <header className="flex items-start gap-4">
        {/* Team logo on a light scrap (team logos are dark line art); until it is uploaded, the first letter stands in. */}
        <Scrap
          seed={`team-${team.id}`}
          edges={['top', 'right', 'bottom', 'left']}
          depth={3}
          shadow={false}
          tone={team.logo?.url ? 'light' : 'dark'}
          className={cn('shrink-0', featured ? 'size-20' : 'size-14')}
          innerClassName={cn('grid place-items-center overflow-hidden', team.logo?.url && 'p-2')}
        >
          {team.logo?.url ? (
            <img src={team.logo.url} alt="" loading="lazy" className="size-full object-contain" />
          ) : (
            <span aria-hidden="true" className={cn('font-extrabold text-gold-400', featured ? 'text-2xl' : 'text-xl')}>
              {name.replace(/^ТО\s+/, '').charAt(0)}
            </span>
          )}
        </Scrap>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-gold-400 uppercase">{t('teams.since', { year: team.since })}</p>
          <h3 className={cn('mt-1 font-bold', featured ? 'text-2xl' : 'text-xl')}>{name}</h3>
          <p className="mt-0.5 text-sm text-muted">{pick(team.role)}</p>
        </div>
      </header>

      <p className={cn('leading-relaxed text-bone/80', featured ? 'text-base' : 'text-[0.95rem]')}>{pick(team.description)}</p>

      {(stats.projects > 0 || stats.posters > 0) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink-700 pt-4 text-sm">
          {stats.projects > 0 && (
            <span className="text-bone">{t('works.voiceCount', { count: stats.projects })}</span>
          )}
          {stats.posters > 0 && (
            <span className="text-bone">{t('works.postersCount', { count: stats.posters })}</span>
          )}
          {stats.projects > 0 && (
            <Link
              to="/#voice"
              state={{ team: team.id }}
              className="group/link ml-auto inline-flex items-center gap-1.5 font-semibold text-gold-400 transition-colors duration-200 hover:text-gold-300"
            >
              {t('teams.showWorks')}
              <Icon name="arrowRight" className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          )}
        </div>
      )}

      {/* The big card is taller than its text: the newest covers fill it and link to the filtered list. */}
      {covers.length > 0 && (
        <Link
          to="/#voice"
          state={{ team: team.id }}
          aria-label={t('teams.showWorks')}
          className="group/covers mt-auto grid grid-cols-4 gap-2 sm:grid-cols-6"
        >
          {covers.map((project) => (
            <img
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

      {team.disclaimer && <LegalNote text={pick(team.disclaimer)} label={t('teams.legal')} />}

      <ExternalLinks links={team.links} className={cn('pt-2', covers.length === 0 && 'mt-auto')} />
    </article>
  )
}

/**
 * Small legal text in a popover above its button: it overlays the page instead of
 * pushing the layout, so opening it does not resize the cards. Closes on outside click or Escape.
 */
function LegalNote({ text, label }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => !root.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={root} className="relative self-start text-xs text-muted">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn('inline-flex items-center gap-1.5 rounded-sm transition-colors duration-200 hover:text-bone', open && 'text-bone')}
      >
        <Icon name="info" className="size-3.5" />
        {label}
      </button>
      {open && (
        <p
          role="note"
          className="absolute bottom-full left-0 z-20 mb-2 w-72 max-w-[calc(100vw-3rem)] animate-fade-up rounded-md border border-ink-600 bg-ink-800 p-3 leading-relaxed text-bone/80 shadow-xl shadow-black/40"
        >
          {text}
        </p>
      )}
    </div>
  )
}
