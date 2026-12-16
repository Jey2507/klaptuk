import { useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { countPosterImages } from '../hooks'
import { buildTypeGroups, matchesTypes, OTHER_GROUP } from '@/shared/lib/type-groups'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { FilterChips } from '@/shared/ui/FilterChips'
import { SearchField } from '@/shared/ui/SearchField'
import { ShowMoreButton } from '@/shared/ui/ShowMoreButton'
import { Reveal } from '@/shared/ui/Reveal'
import { ViewToggle } from '@/shared/ui/ViewToggle'
import { useViewMode } from '@/shared/lib/useViewMode'
import { fillRows, useGridColumns } from '@/shared/lib/useGridColumns'
import { PosterCard } from './PosterCard'
import { PosterTable } from './PosterTable'
import { isHunt } from '../lib/logo-hunt'

/** Chip key of the "Де лого?" filter, next to the format groups. */
const HUNT_GROUP = 'logo-hunt'

const COLLAPSED_COUNT = 10
// Mirrors the tile grid classes below (grid-cols-2 sm:grid-cols-3 lg:grid-cols-5).
const GRID_COLUMNS = { base: 2, sm: 3, lg: 5 }

const text = (field) => [field?.uk, field?.en].filter(Boolean).join(' ').toLowerCase()

/** Poster gallery with title search and format filter. `onCollapse` lets the parent scroll back up. */
export function PostersPanel({ posters, onCollapse }) {
  const { t } = useTranslation()
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query).trim().toLowerCase()
  const [expanded, setExpanded] = useState(false)
  const [view, setView] = useViewMode()
  const isList = view === 'list'
  const cols = useGridColumns(GRID_COLUMNS)

  // Counts are poster versions (images), the same number the tab shows.
  const groups = useMemo(() => buildTypeGroups(posters, { weight: (p) => p.count ?? 1 }), [posters])
  const hunts = posters.filter(isHunt)
  const activeTypes = groups.find((g) => g.key === group)?.types
  const inGroup = (p) => (group === HUNT_GROUP ? isHunt(p) : matchesTypes(p, activeTypes))
  const filtered = posters.filter((p) => inGroup(p) && (!q || text(p.title).includes(q)))
  // While searching (or in the list view, which is for counting), show every match; otherwise collapse the long grid.
  const canCollapse = !isList && !q && filtered.length > COLLAPSED_COUNT
  const visible = canCollapse && !expanded ? filtered.slice(0, fillRows(filtered.length, COLLAPSED_COUNT, cols)) : filtered

  const toggle = () => {
    if (expanded) onCollapse?.()
    setExpanded((v) => !v)
  }

  return (
    <div>
      <SearchField value={query} onChange={setQuery} label={t('posters.search')} className="mb-4" />
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <FilterChips
          value={group}
          onChange={setGroup}
          options={[
            { key: '', label: t('filters.all'), count: countPosterImages(posters) },
            ...groups.map((g) => ({ key: g.key, label: g.key === OTHER_GROUP ? t('filters.other') : t(`types.${g.key}`), count: g.count })),
            ...(hunts.length ? [{ key: HUNT_GROUP, label: t('hunt.filter'), count: countPosterImages(hunts) }] : []),
          ]}
        />
        <p className="ml-auto text-sm text-muted tabular-nums" aria-live="polite">
          {q && <span className="animate-fade-in">{t('works.postersCount', { count: countPosterImages(filtered) })}</span>}
        </p>
        <ViewToggle value={view} onChange={setView} />
      </div>

      {/* pt-5: room for the hunt mark (-top-2) plus the hover lift and its shadow; -mt-2 keeps the grid where it was. */}
      <AnimatedHeight className="-mx-3 -mt-2 px-3 pt-5">
        {/*
          Each tile spans two subgrid rows (image, caption): same-size 2:3 tiles on one baseline per row,
          and the captions below them start on one line.
        */}
        {filtered.length === 0 ? (
          <p className="animate-fade-in py-16 text-center text-muted">{t('posters.empty')}</p>
        ) : isList ? (
          <PosterTable posters={filtered} />
        ) : (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 pb-4 sm:grid-cols-3 lg:grid-cols-5">
            {visible.map((poster, i) => (
              <Reveal as="li" key={poster.id} delay={(i % 5) * 70} className="row-span-2 grid grid-rows-subgrid gap-y-3">
                <PosterCard poster={poster} />
              </Reveal>
            ))}
          </ul>
        )}
      </AnimatedHeight>

      {canCollapse && (
        <ShowMoreButton
          expanded={expanded}
          onToggle={toggle}
          moreLabel={t('posters.showAll', { count: countPosterImages(filtered) })}
          lessLabel={t('posters.showLess')}
        />
      )}
    </div>
  )
}
