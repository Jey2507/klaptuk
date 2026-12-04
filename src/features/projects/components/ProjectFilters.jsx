import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'

// One look for every "on" filter: gold outline with a light tint (no solid gold blocks).
const ACTIVE = 'border-gold-400 bg-gold-400/10 font-semibold text-gold-300'
const IDLE = 'border-ink-600 text-muted hover:border-gold-500/60 hover:text-bone'

const pill = 'rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200'

/**
 * Row 1: search + lead-only switch. Row 2: team chips | format select, result count on the right.
 * `count` is shown only while `showCount` (i.e. something is filtered).
 */
export function ProjectFilters({ filters, onChange, teams, types, count, showCount }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const set = (patch) => onChange({ ...filters, ...patch })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <label className="relative block w-full sm:flex-1">
          <span className="sr-only">{t('voice.search')}</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder={t('voice.search')}
            className="w-full rounded-md border border-ink-600 bg-ink-900 py-2.5 pr-4 pl-10 placeholder:text-muted focus:border-gold-400 focus:outline-none"
          />
        </label>

        <button
          type="button"
          role="switch"
          aria-checked={filters.leadOnly}
          onClick={() => set({ leadOnly: !filters.leadOnly })}
          // Same shape and height as the search field next to it.
          className={cn(
            'inline-flex shrink-0 items-center gap-2.5 self-start rounded-md border px-3.5 py-2.5 text-sm transition-colors duration-200 sm:self-stretch',
            filters.leadOnly ? ACTIVE : IDLE,
          )}
        >
          <span
            aria-hidden="true"
            className={cn('relative h-5 w-9 rounded-full transition-colors duration-300', filters.leadOnly ? 'bg-gold-400' : 'bg-ink-600')}
          >
            <span
              className={cn(
                'absolute top-0.5 left-0.5 grid size-4 place-items-center rounded-full shadow transition-transform duration-300 ease-(--ease-soft)',
                filters.leadOnly ? 'translate-x-4 bg-ink-950 text-gold-400' : 'bg-bone text-ink-950',
              )}
            >
              <Icon name="star" className="size-2.5" />
            </span>
          </span>
          {t('voice.leadOnly')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={cn(pill, filters.team ? IDLE : ACTIVE)} onClick={() => set({ team: '' })}>
          {t('voice.allTeams')}
        </button>
        {teams.map((team) => (
          <button
            key={team.id}
            type="button"
            className={cn(pill, filters.team === team.id ? ACTIVE : IDLE)}
            onClick={() => set({ team: filters.team === team.id ? '' : team.id })}
          >
            {pick(team.name)}
          </button>
        ))}

        {/* Separates the format filter from the team chips: different dimension. */}
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-ink-700 sm:block" />

        <label className="relative inline-flex">
          <span className="sr-only">{t('voice.allTypes')}</span>
          <select
            value={filters.type}
            onChange={(e) => set({ type: e.target.value })}
            className={cn(
              pill,
              'cursor-pointer appearance-none pr-9 focus-visible:border-gold-400 focus-visible:outline-none',
              filters.type ? ACTIVE : cn('bg-transparent', IDLE),
            )}
          >
            <option value="" className="bg-ink-900 text-bone">
              {t('voice.allTypes')}
            </option>
            {types.map((type) => (
              <option key={type} value={type} className="bg-ink-900 text-bone">
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
          <Icon
            name="chevronDown"
            className={cn(
              'pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 transition-colors duration-200',
              filters.type ? 'text-gold-300' : 'text-muted',
            )}
          />
        </label>

        <p className="ml-auto text-sm text-muted tabular-nums" aria-live="polite">
          {showCount && <span className="animate-fade-in">{t('voice.count', { count })}</span>}
        </p>
      </div>
    </div>
  )
}
