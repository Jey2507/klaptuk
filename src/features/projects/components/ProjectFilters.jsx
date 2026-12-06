import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { FilterChips } from '@/shared/ui/FilterChips'
import { Icon } from '@/shared/ui/Icon'

// One look for every "on" filter: gold outline with a light tint (no solid gold blocks).
const ACTIVE = 'border-gold-400 bg-gold-400/10 font-semibold text-gold-300'
const IDLE = 'border-ink-600 text-muted hover:border-gold-500/60 hover:text-bone'

/**
 * Row 1: search + lead-only switch. Row 2: format chips (same as the posters tab), result count on the right.
 * `teamName` is set only when a team card's "see the work" link filtered the list: it shows as a removable chip.
 * `count` is shown only while `showCount` (i.e. something is filtered).
 */
export function ProjectFilters({ filters, onChange, teamName, typeOptions, group, count, showCount }) {
  const { t } = useTranslation()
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
        {teamName && (
          <>
            <button
              type="button"
              onClick={() => set({ team: '' })}
              aria-label={t('voice.clearTeam', { team: teamName })}
              className={cn('inline-flex animate-fade-in items-center gap-1.5 rounded-full border py-1.5 pr-2.5 pl-3.5 text-sm transition-colors duration-200', ACTIVE)}
            >
              {teamName}
              <Icon name="close" className="size-3.5" />
            </button>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-ink-700" />
          </>
        )}

        <FilterChips options={typeOptions} value={group} onChange={(key) => set({ group: key })} />

        <p className="ml-auto text-sm text-muted tabular-nums" aria-live="polite">
          {showCount && <span className="animate-fade-in">{t('voice.count', { count })}</span>}
        </p>
      </div>
    </div>
  )
}
