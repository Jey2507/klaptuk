import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { countPosterImages } from '../hooks'
import { cn } from '@/shared/lib/cn'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { ShowMoreButton } from '@/shared/ui/ShowMoreButton'
import { PosterCard } from './PosterCard'

const COLLAPSED_COUNT = 10
/** Formats with fewer posters than this are grouped under "Other" so the filter row stays short. */
const MIN_TYPE_SIZE = 3
const OTHER = 'other'

const chip = (active) =>
  cn(
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200',
    active ? 'border-gold-400 bg-gold-400 font-semibold text-ink-950' : 'border-ink-600 text-muted hover:border-gold-500/60 hover:text-bone',
  )

/**
 * Filter groups sorted by size. Rare formats collapse into one "Other" group,
 * but only when there are at least two of them (one rare format keeps its own name).
 * Counts are poster versions (images), the same number the hero and the tab show.
 */
function buildGroups(posters) {
  const counts = new Map()
  for (const p of posters) counts.set(p.type, (counts.get(p.type) ?? 0) + (p.count ?? 1))

  const rare = [...counts].filter(([, n]) => n < MIN_TYPE_SIZE).map(([key]) => key)
  const groupRare = rare.length > 1
  const groups = [...counts]
    .filter(([key]) => !groupRare || !rare.includes(key))
    .map(([key, count]) => ({ key, types: [key], count }))
    .sort((a, b) => b.count - a.count)

  if (groupRare) {
    groups.push({ key: OTHER, types: rare, count: rare.reduce((sum, key) => sum + counts.get(key), 0) })
  }
  return groups
}

/** Poster gallery with format filter. `onCollapse` lets the parent scroll back up. */
export function PostersPanel({ posters, onCollapse }) {
  const { t } = useTranslation()
  const [group, setGroup] = useState('')
  const [expanded, setExpanded] = useState(false)

  const groups = useMemo(() => buildGroups(posters), [posters])
  const activeTypes = groups.find((g) => g.key === group)?.types
  const filtered = activeTypes ? posters.filter((p) => activeTypes.includes(p.type)) : posters
  const canCollapse = filtered.length > COLLAPSED_COUNT
  const visible = canCollapse && !expanded ? filtered.slice(0, COLLAPSED_COUNT) : filtered

  const toggle = () => {
    if (expanded) onCollapse?.()
    setExpanded((v) => !v)
  }

  const count = (n, active) => (
    <span className={cn('text-xs tabular-nums', active ? 'text-ink-950/70' : 'text-muted/60')}>{n}</span>
  )

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        <button type="button" className={chip(!group)} onClick={() => setGroup('')}>
          {t('posters.all')}
          {count(countPosterImages(posters), !group)}
        </button>
        {groups.map((g) => (
          <button key={g.key} type="button" className={chip(group === g.key)} onClick={() => setGroup(g.key)}>
            {g.key === OTHER ? t('posters.other') : t(`types.${g.key}`)}
            {count(g.count, group === g.key)}
          </button>
        ))}
      </div>

      <AnimatedHeight className="-mx-3 px-3 pt-3">
        {/*
          Each tile spans two subgrid rows (image, caption): posters keep their natural aspect ratio
          but stand on one baseline per row, and the captions below them start on one line.
        */}
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 pb-4 sm:grid-cols-3 lg:grid-cols-5">
          {visible.map((poster, i) => (
            <li key={poster.id} className="row-span-2 grid animate-fade-up grid-rows-subgrid gap-y-3" style={{ animationDelay: `${(i % COLLAPSED_COUNT) * 30}ms` }}>
              <PosterCard poster={poster} />
            </li>
          ))}
        </ul>
      </AnimatedHeight>

      {canCollapse && (
        <ShowMoreButton
          expanded={expanded}
          onToggle={toggle}
          moreLabel={t('posters.showAll', { count: countPosterImages(filtered) })}
          lessLabel={t('posters.showLess')}
        />
      )}

      {/* Previews are described, not shown as a gallery. */}
      <p className="mt-10 flex items-baseline gap-3 border-t border-ink-700 pt-6 text-[0.95rem] leading-relaxed text-bone/80">
        <span className="shrink-0 text-xl font-bold text-gold-400">300+</span>
        {t('posters.previews')}
      </p>
    </div>
  )
}
