import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePosters } from '@/features/posters/hooks'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { IconButton, Tag } from './media'
import { inputClass, secondaryButton } from './form-styles'

/** Every image of every poster: Klaptuk's versions first, then the original title poster. */
const posterImages = (poster) => [
  ...(poster.images ?? [])
    .filter((i) => i.url)
    .map((image, i) => ({ key: `${poster.id}:${i}`, url: image.url, poster, original: false })),
  ...(poster.original?.url ? [{ key: `${poster.id}:original`, url: poster.original.url, poster, original: true }] : []),
]

const normalize = (s) => (s ?? '').toLocaleLowerCase('uk').trim()

/** Poster linked to the project draft by id, or with the same Ukrainian/English title. */
const relatedTo = (project) => {
  const titles = [project?.titleUk, project?.titleEn].map(normalize).filter(Boolean)
  return (p) =>
    Boolean(project?.id && p.projectId === project.id) ||
    titles.some((t) => t === normalize(p.title?.uk) || t === normalize(p.title?.en))
}

/**
 * Cover suggestions from existing posters: images of posters related to `project` are shown right away,
 * "Усі постери" opens a dialog with every poster image and a search.
 * Calls `onPick({ url, source: 'poster', ref: null })`. No Storage `path` is copied,
 * so the project never deletes a file that belongs to the poster.
 */
export function PosterImagePicker({ project, currentUrl, onPick }) {
  const { data: posters = [] } = usePosters()
  const [open, setOpen] = useState(false)
  const pick = (url) => onPick({ url, source: 'poster', ref: null })

  const isRelated = relatedTo(project)
  const suggestions = posters.filter(isRelated).flatMap(posterImages)
  const total = posters.reduce((n, p) => n + posterImages(p).length, 0)

  return (
    <div className="flex shrink-0 flex-col gap-2">
      {suggestions.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-gold-300">З постерів цього проєкту</span>
          <ul className="grid grid-cols-4 gap-2">
            {suggestions.slice(0, 8).map((item) => (
              <li key={item.key}>
                <Thumb item={item} current={item.url === currentUrl} onPick={pick} compact />
              </li>
            ))}
          </ul>
        </div>
      )}
      {total > 0 && (
        <button type="button" onClick={() => setOpen(true)} className={cn(secondaryButton, 'w-full')}>
          <Icon name="image" className="size-4" />
          {suggestions.length ? 'Усі постери' : 'Вибрати з постерів'}
        </button>
      )}
      {open &&
        createPortal(
          <PosterDialog
            posters={posters}
            isRelated={isRelated}
            currentUrl={currentUrl}
            onClose={() => setOpen(false)}
            onPick={(url) => {
              pick(url)
              setOpen(false)
            }}
          />,
          document.body,
        )}
    </div>
  )
}

function PosterDialog({ posters, isRelated, currentUrl, onClose, onPick }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const { related, others } = useMemo(() => {
    const q = normalize(query)
    const list = posters.filter((p) => !q || normalize(p.title?.uk).includes(q) || normalize(p.title?.en).includes(q))
    return {
      related: list.filter(isRelated).flatMap(posterImages),
      others: list.filter((p) => !isRelated(p)).flatMap(posterImages),
    }
  }, [posters, isRelated, query])

  return (
    <div
      className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-ink-950/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Вибрати обкладинку з постерів"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full w-full max-w-5xl animate-fade-up flex-col gap-4 rounded-xl border border-ink-700 bg-ink-900 p-5 sm:max-h-[52rem] sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Обкладинка з постерів</h2>
            <p className="text-sm text-muted">Натисніть на картинку, щоб зробити її обкладинкою проєкту.</p>
          </div>
          <IconButton label="Закрити" icon="close" onClick={onClose} />
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Пошук за назвою постера"
          autoFocus
          className={inputClass}
        />

        <div className="-mr-2 flex min-h-0 flex-col gap-6 overflow-y-auto pr-2 [scrollbar-width:thin]">
          {related.length + others.length === 0 && <p className="text-sm text-muted">Нічого не знайдено.</p>}
          {related.length > 0 && <Group title="Цього проєкту" items={related} currentUrl={currentUrl} onPick={onPick} />}
          {others.length > 0 && (
            <Group title={related.length ? 'Інші постери' : 'Усі постери'} items={others} currentUrl={currentUrl} onPick={onPick} />
          )}
        </div>
      </div>
    </div>
  )
}

function Group({ title, items, currentUrl, onPick }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gold-300">{title}</h3>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.key}>
            <Thumb item={item} current={item.url === currentUrl} onPick={onPick} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Thumb({ item, current, onPick, compact = false }) {
  const title = item.poster.title?.uk
  return (
    <button
      type="button"
      onClick={() => onPick(item.url)}
      disabled={current}
      title={item.original ? `${title} (оригінал)` : title}
      className="group flex w-full flex-col gap-1.5 text-left"
    >
      <span
        className={cn(
          'relative block aspect-[2/3] overflow-hidden rounded-md border bg-ink-950 transition-colors',
          current ? 'border-gold-400' : 'border-ink-700 group-hover:border-gold-400/60',
        )}
      >
        <img src={item.url} alt="" loading="lazy" className="size-full object-cover" />
        {!compact && (
          <span className="absolute top-1.5 left-1.5 flex gap-1">
            {item.original && <Tag>оригінал</Tag>}
            {current && <Tag gold>зараз</Tag>}
          </span>
        )}
        {compact && current && <span className="absolute inset-x-0 bottom-0 h-1 bg-gold-400" />}
      </span>
      {!compact && <span className="line-clamp-2 text-xs text-muted transition-colors group-hover:text-bone">{title}</span>}
    </button>
  )
}
