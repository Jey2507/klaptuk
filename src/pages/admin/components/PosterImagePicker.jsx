import { useEffect, useMemo, useState } from 'react'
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

/**
 * "Вибрати з постерів": a button that opens a dialog with the images of existing posters.
 * Posters linked to `project` (or with the same title) go first. Calls `onPick({ url, source: 'poster', ref: null })`.
 * No Storage `path` is copied, so the project never deletes a file that belongs to the poster.
 */
export function PosterImagePicker({ project, currentUrl, onPick }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(secondaryButton, 'w-full')}>
        <Icon name="image" className="size-4" />
        Вибрати з постерів
      </button>
      {open && (
        <PosterDialog
          project={project}
          currentUrl={currentUrl}
          onClose={() => setOpen(false)}
          onPick={(url) => {
            onPick({ url, source: 'poster', ref: null })
            setOpen(false)
          }}
        />
      )}
    </>
  )
}

function PosterDialog({ project, currentUrl, onClose, onPick }) {
  const { data: posters = [], isPending } = usePosters()
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const { related, others } = useMemo(() => {
    const titles = [project?.titleUk, project?.titleEn].map(normalize).filter(Boolean)
    const isRelated = (p) =>
      (project?.id && p.projectId === project.id) || titles.some((t) => t === normalize(p.title?.uk) || t === normalize(p.title?.en))
    const q = normalize(query)
    const matches = (p) => !q || normalize(p.title?.uk).includes(q) || normalize(p.title?.en).includes(q)
    const list = posters.filter(matches)
    return {
      related: list.filter(isRelated).flatMap(posterImages),
      others: list.filter((p) => !isRelated(p)).flatMap(posterImages),
    }
  }, [posters, project, query])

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
        className="flex max-h-[min(52rem,100%)] w-full max-w-5xl animate-fade-up flex-col gap-4 rounded-xl border border-ink-700 bg-ink-900 p-5 sm:p-6"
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
          {isPending && <p className="text-sm text-muted">Завантаження...</p>}
          {!isPending && related.length + others.length === 0 && (
            <p className="text-sm text-muted">{query ? 'Нічого не знайдено.' : 'Постерів поки немає.'}</p>
          )}
          {related.length > 0 && (
            <Group title="Цього проєкту" items={related} currentUrl={currentUrl} onPick={onPick} />
          )}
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
        {items.map((item) => {
          const current = item.url === currentUrl
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => onPick(item.url)}
                title={item.poster.title?.uk}
                className={cn(
                  'group flex w-full flex-col gap-1.5 text-left',
                  current && 'pointer-events-none',
                )}
              >
                <span
                  className={cn(
                    'relative block aspect-[2/3] overflow-hidden rounded-md border bg-ink-950 transition-colors',
                    current ? 'border-gold-400' : 'border-ink-700 group-hover:border-gold-400/60',
                  )}
                >
                  <img src={item.url} alt="" loading="lazy" className="size-full object-cover" />
                  <span className="absolute top-1.5 left-1.5 flex gap-1">
                    {item.original && <Tag>оригінал</Tag>}
                    {current && <Tag gold>зараз</Tag>}
                  </span>
                </span>
                <span className="line-clamp-2 text-xs text-muted transition-colors group-hover:text-bone">
                  {item.poster.title?.uk}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
