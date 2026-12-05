import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { usePosters, useReorderPosters } from '@/features/posters/hooks'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { SearchInput } from './components/form'
import { errorText, primaryButton } from './components/form-styles'
import { Loader } from '@/shared/ui/Loader'
import { Img } from '@/shared/ui/Img'

export default function AdminPostersPage() {
  const { data: posters = [], isPending } = usePosters()
  const reorder = useReorderPosters()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const visible = q
    ? posters.filter((p) => `${p.title.uk} ${p.title.en ?? ''}`.toLowerCase().includes(q))
    : posters
  const withoutImage = posters.filter((p) => !p.images?.length).length

  // Arrows swap a poster with its neighbour in the full list (not just the filtered one).
  const move = (poster, dir) => {
    const i = posters.findIndex((p) => p.id === poster.id)
    const j = i + dir
    if (j < 0 || j >= posters.length) return
    const next = [...posters]
    ;[next[i], next[j]] = [next[j], next[i]]
    reorder.mutate(next)
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold">Постери</h1>
          <p className="text-sm text-muted">
            {posters.length} шт., без зображення: <span className="text-gold-300">{withoutImage}</span>. Порядок тут = порядок
            на сайті.
          </p>
        </div>
        <Link to="/admin/posters/new" className={primaryButton}>
          + Додати постер
        </Link>
      </header>

      <SearchInput value={query} onChange={setQuery} placeholder="Пошук за назвою" className="max-w-sm" />

      {reorder.isError && <p className="text-sm text-red-300">Не вдалося змінити порядок: {errorText(reorder.error)}</p>}

      {isPending ? (
        <Loader label="Завантаження..." className="items-start" />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {visible.map((poster) => (
            <PosterTile
              key={poster.id}
              poster={poster}
              onMove={q ? null : (dir) => move(poster, dir)}
              isFirst={poster.id === posters[0]?.id}
              isLast={poster.id === posters.at(-1)?.id}
            />
          ))}
        </ul>
      )}
      {!isPending && !visible.length && <p className="text-sm text-muted">Нічого не знайдено.</p>}
    </div>
  )
}

function PosterTile({ poster, onMove, isFirst, isLast }) {
  const { t } = useTranslation()
  const image = poster.images?.[0]

  return (
    <li className="group flex flex-col gap-2">
      <Link
        to={`/admin/posters/${poster.id}`}
        className="relative block aspect-[2/3] overflow-hidden rounded-md border border-ink-700 bg-ink-900 transition-colors hover:border-gold-400/60"
      >
        {image ? (
          <Img src={image.url} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col justify-between p-3">
            <span className="text-[0.65rem] font-semibold tracking-wider text-muted uppercase">{t(`types.${poster.type}`)}</span>
            <span className="text-sm leading-snug font-semibold">{poster.title.uk}</span>
            <span className="self-start rounded-full bg-gold-400/15 px-2 py-0.5 text-[0.7rem] text-gold-300">без зображення</span>
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1">
          {poster.count > 1 && <Badge>×{poster.count}</Badge>}
          {poster.original && <Badge title="Є оригінал для порівняння">ориг.</Badge>}
        </div>
      </Link>

      <div className="flex items-start justify-between gap-2">
        <Link to={`/admin/posters/${poster.id}`} className="text-sm leading-snug transition-colors hover:text-gold-300">
          {poster.title.uk}
        </Link>
        {onMove && (
          <div className="flex shrink-0 gap-0.5">
            <MoveButton label="Раніше" icon="arrowUp" className="-rotate-90" disabled={isFirst} onClick={() => onMove(-1)} />
            <MoveButton label="Пізніше" icon="arrowUp" className="rotate-90" disabled={isLast} onClick={() => onMove(1)} />
          </div>
        )}
      </div>
    </li>
  )
}

function Badge({ children, title }) {
  return (
    <span title={title} className="rounded-full bg-ink-950/85 px-2 py-0.5 text-[0.7rem] font-bold text-gold-400 backdrop-blur-sm">
      {children}
    </span>
  )
}

function MoveButton({ label, icon, className, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 place-items-center rounded-sm text-muted transition-colors hover:bg-ink-800 hover:text-bone disabled:opacity-25"
    >
      <Icon name={icon} className={cn('size-4', className)} />
    </button>
  )
}
