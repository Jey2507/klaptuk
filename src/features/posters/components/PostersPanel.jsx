import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { countPosterImages } from '../hooks'
import { buildTypeGroups, matchesTypes, OTHER_GROUP } from '@/shared/lib/type-groups'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { FilterChips } from '@/shared/ui/FilterChips'
import { ShowMoreButton } from '@/shared/ui/ShowMoreButton'
import { Reveal } from '@/shared/ui/Reveal'
import { PosterCard } from './PosterCard'

const COLLAPSED_COUNT = 10

/** Poster gallery with format filter. `onCollapse` lets the parent scroll back up. */
export function PostersPanel({ posters, onCollapse }) {
  const { t } = useTranslation()
  const [group, setGroup] = useState('')
  const [expanded, setExpanded] = useState(false)

  // Counts are poster versions (images), the same number the tab shows.
  const groups = useMemo(() => buildTypeGroups(posters, { weight: (p) => p.count ?? 1 }), [posters])
  const activeTypes = groups.find((g) => g.key === group)?.types
  const filtered = posters.filter((p) => matchesTypes(p, activeTypes))
  const canCollapse = filtered.length > COLLAPSED_COUNT
  const visible = canCollapse && !expanded ? filtered.slice(0, COLLAPSED_COUNT) : filtered

  const toggle = () => {
    if (expanded) onCollapse?.()
    setExpanded((v) => !v)
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        <FilterChips
          value={group}
          onChange={setGroup}
          options={[
            { key: '', label: t('filters.all'), count: countPosterImages(posters) },
            ...groups.map((g) => ({ key: g.key, label: g.key === OTHER_GROUP ? t('filters.other') : t(`types.${g.key}`), count: g.count })),
          ]}
        />
      </div>

      <AnimatedHeight className="-mx-3 px-3 pt-3">
        {/*
          Each tile spans two subgrid rows (image, caption): same-size 2:3 tiles on one baseline per row,
          and the captions below them start on one line.
        */}
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 pb-4 sm:grid-cols-3 lg:grid-cols-5">
          {visible.map((poster, i) => (
            <Reveal as="li" key={poster.id} delay={(i % 5) * 70} className="row-span-2 grid grid-rows-subgrid gap-y-3">
              <PosterCard poster={poster} />
            </Reveal>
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
