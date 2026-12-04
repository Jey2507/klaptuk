import { useEffect, useRef, useState } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useDeletePoster, usePosters, useSavePoster } from '@/features/posters/hooks'
import { useProjects } from '@/features/projects/hooks'
import { uniqueSlug } from '@/shared/lib/slugify'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { Checkbox, Field, FormSection } from './components/form'
import { dangerButton, errorText, inputClass, primaryButton, secondaryButton } from './components/form-styles'
import { previewUrl } from '@/shared/lib/image'

const TYPES = ['anime', 'film', 'series', 'animated-film', 'animated-series', 'documentary', 'docuseries', 'drama', 'donghua']

const EMPTY = {
  id: null,
  title: { uk: '', en: null },
  type: 'anime',
  count: 1,
  assist: false,
  commission: false,
  projectId: null,
  sourceUrl: null,
  images: [],
  original: null,
  order: 0,
}

/** Form state: strings instead of nulls, so inputs stay controlled. */
const toDraft = (p) => ({
  ...p,
  titleUk: p.title.uk ?? '',
  titleEn: p.title.en ?? '',
  sourceUrl: p.sourceUrl ?? '',
  projectId: p.projectId ?? '',
})

const fromDraft = ({ titleUk, titleEn, ...d }) => ({
  id: d.id,
  title: { uk: titleUk.trim(), en: titleEn.trim() || null },
  type: d.type,
  count: Math.max(Number(d.count) || 1, d.images.length),
  assist: d.assist,
  commission: d.commission,
  projectId: d.projectId || null,
  sourceUrl: d.sourceUrl.trim() || null,
  images: d.images,
  original: d.original,
  order: d.order,
})

export default function AdminPosterEditPage() {
  const { id } = useParams()
  const { data: posters, isPending } = usePosters()
  if (isPending) return <p className="text-sm text-muted">Завантаження...</p>

  const isNew = id === 'new'
  const poster = isNew ? null : posters?.find((p) => p.id === id)
  if (!isNew && !poster) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">Постер не знайдено.</p>
        <BackLink />
      </div>
    )
  }
  return <PosterEditor key={id} poster={poster} posters={posters ?? []} />
}

function BackLink() {
  return (
    <Link to="/admin/posters" className="text-sm text-muted transition-colors hover:text-bone">
      ← Усі постери
    </Link>
  )
}

function PosterEditor({ poster, posters }) {
  const navigate = useNavigate()
  const save = useSavePoster()
  const remove = useDeletePoster()
  const { data: projects = [] } = useProjects()
  const isNew = !poster
  const [draft, setDraft] = useState(() => toDraft(poster ?? EMPTY))
  const [saved, setSaved] = useState(false)

  const set = (field, value) => {
    setDraft((d) => ({ ...d, [field]: value }))
    setSaved(false)
  }
  const result = fromDraft(draft)
  const dirty = JSON.stringify(result) !== JSON.stringify(fromDraft(toDraft(poster ?? EMPTY)))
  const invalid = !result.title.uk
  const busy = save.isPending || remove.isPending

  // Set right before navigating away on purpose (after create / delete), so the guard lets it through.
  const leaving = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  )
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const project = projects.find((p) => p.id === draft.projectId)

  const submit = (event) => {
    event.preventDefault()
    if (invalid || busy) return
    const item = isNew
      ? {
          ...result,
          id: uniqueSlug(result.title.uk, new Set(posters.map((p) => p.id))),
          // New posters go first, like on the site (newest first).
          order: Math.min(0, ...posters.map((p) => p.order ?? 0)) - 1,
        }
      : result
    save.mutate(
      { poster: item, previous: poster },
      {
        onSuccess: (stored) => {
          setSaved(true)
          if (isNew) {
            leaving.current = true
            navigate(`/admin/posters/${stored.id}`, { replace: true })
          }
          else setDraft(toDraft(stored))
        },
      },
    )
  }

  const destroy = () => {
    if (!window.confirm(`Видалити постер «${poster.title.uk}»? Його зображення теж буде видалено.`)) return
    remove.mutate(poster, {
      onSuccess: () => {
        leaving.current = true
        navigate('/admin/posters', { replace: true })
      },
    })
  }

  return (
    <form onSubmit={submit} className="flex max-w-4xl flex-col gap-6">
      <BackLink />
      <h1 className="font-display text-2xl font-semibold">{isNew ? 'Новий постер' : poster.title.uk}</h1>

      <FormSection title="Зображення" description="Версії Клаптика. Перша показується на сайті, решта у вікні постера.">
        <ImageList images={draft.images} onChange={(images) => set('images', images)} />
      </FormSection>

      <FormSection
        title="Оригінал"
        description="Оригінальний постер тайтлу. Показується лише у вікні постера поруч з версією Клаптика, для порівняння."
      >
        <OriginalPicker value={draft.original} project={project} onChange={(original) => set('original', original)} />
      </FormSection>

      <FormSection title="Опис">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Назва (українською) *">
            <input value={draft.titleUk} onChange={(e) => set('titleUk', e.target.value)} required className={inputClass} />
          </Field>
          <Field label="Назва (англійською)" hint="Офіційна англійська назва, якщо є. Порожньо = на англ. версії сайту буде українська.">
            <input value={draft.titleEn} onChange={(e) => set('titleEn', e.target.value)} className={inputClass} />
          </Field>
          <TypeSelect value={draft.type} onChange={(v) => set('type', v)} />
          <Field label="Кількість версій" hint="Скільки варіантів постера зробив Клаптик (не менше, ніж завантажено).">
            <input
              type="number"
              min={1}
              value={draft.count}
              onChange={(e) => set('count', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Проєкт озвучення" hint="Якщо Клаптик також озвучував цей тайтл.">
            <select value={draft.projectId} onChange={(e) => set('projectId', e.target.value)} className={inputClass}>
              <option value="">Не пов'язано</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title.uk} ({p.yearFrom})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Посилання на публікацію" hint="Пост у Telegram, де вийшов постер.">
            <input
              type="url"
              value={draft.sourceUrl}
              onChange={(e) => set('sourceUrl', e.target.value)}
              placeholder="https://t.me/..."
              className={inputClass}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Checkbox label="Допомога з постером (не повністю авторський)" checked={draft.assist} onChange={(v) => set('assist', v)} />
          <Checkbox label="На замовлення" checked={draft.commission} onChange={(v) => set('commission', v)} />
        </div>
      </FormSection>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-ink-700 bg-ink-950/95 px-1 py-4 backdrop-blur-sm">
        <button type="submit" disabled={!dirty || invalid || busy} className={primaryButton}>
          {save.isPending ? 'Зберігаємо...' : isNew ? 'Створити' : 'Зберегти'}
        </button>
        {!isNew && (
          <button type="button" disabled={!dirty || busy} onClick={() => setDraft(toDraft(poster))} className={secondaryButton}>
            Скасувати зміни
          </button>
        )}
        {saved && !dirty && <span className="text-sm text-gold-300">Збережено</span>}
        {save.isError && <span className="text-sm text-red-300">Не вдалося зберегти: {errorText(save.error)}</span>}
        {remove.isError && <span className="text-sm text-red-300">Не вдалося видалити: {errorText(remove.error)}</span>}
        {!isNew && (
          <button type="button" disabled={busy} onClick={destroy} className={cn(dangerButton, 'ml-auto')}>
            {remove.isPending ? 'Видаляємо...' : 'Видалити постер'}
          </button>
        )}
      </div>

      {blocker.state === 'blocked' && <LeaveDialog onStay={() => blocker.reset()} onLeave={() => blocker.proceed()} />}
    </form>
  )
}

function TypeSelect({ value, onChange }) {
  const { t } = useTranslation()
  return (
    <Field label="Формат">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {TYPES.map((type) => (
          <option key={type} value={type}>
            {t(`types.${type}`, { lng: 'uk' })}
          </option>
        ))}
      </select>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Images                                                               */

const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif'

/** Hidden file input + drop zone. Calls `onFiles` with image files only. */
function DropZone({ multiple, onFiles, children, className }) {
  const inputRef = useRef(null)
  const [over, setOver] = useState(false)
  const take = (list) => {
    const files = [...list].filter((f) => f.type.startsWith('image/'))
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }
  return (
    <button
      type="button"
      onClick={() => inputRef.current.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        take(e.dataTransfer.files)
      }}
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-4 text-center text-sm transition-colors',
        over ? 'border-gold-400 bg-gold-400/10 text-gold-200' : 'border-ink-600 text-muted hover:border-gold-400/60 hover:text-bone',
        className,
      )}
    >
      <Icon name="image" className="size-6" />
      {children}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        hidden
        onChange={(e) => {
          take(e.target.files)
          e.target.value = ''
        }}
      />
    </button>
  )
}

/** Shows a stored image (`url`) or a picked file (`file`, previewed locally). */
function Preview({ image, alt = '' }) {
  const src = image?.file ? previewUrl(image.file) : image?.url
  return src ? <img src={src} alt={alt} className="size-full object-cover" /> : null
}

function ImageList({ images, onChange }) {
  const add = (files) => onChange([...images, ...files.map((file) => ({ file }))])
  const removeAt = (i) => onChange(images.filter((_, j) => j !== i))
  const move = (i, dir) => {
    const next = [...images]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    onChange(next)
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {images.map((image, i) => (
        <li key={image.path ?? image.url ?? image.file.name + i} className="flex flex-col gap-2">
          <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-ink-700 bg-ink-950">
            <Preview image={image} />
            <span className="absolute top-2 left-2 flex gap-1">
              {i === 0 && <Tag gold>Головна</Tag>}
              {image.file && <Tag>Нове</Tag>}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-0.5">
              <IconButton label="Лівіше" icon="arrowUp" iconClassName="-rotate-90" disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton
                label="Правіше"
                icon="arrowUp"
                iconClassName="rotate-90"
                disabled={i === images.length - 1}
                onClick={() => move(i, 1)}
              />
            </div>
            <IconButton label="Прибрати" icon="close" danger onClick={() => removeAt(i)} />
          </div>
        </li>
      ))}
      <li>
        <DropZone multiple onFiles={add} className="aspect-[2/3] w-full">
          <span>
            Додати зображення
            <br />
            <span className="text-xs text-muted/70">або перетягніть сюди</span>
          </span>
        </DropZone>
      </li>
    </ul>
  )
}

const SOURCE_LABEL = { upload: 'завантажено', anilist: 'AniList', wikipedia: 'Wikipedia', url: 'посилання' }

function OriginalPicker({ value, project, onChange }) {
  const [url, setUrl] = useState('')
  const cover = project?.cover
  const sameAsCover = cover && value?.url === cover.url

  const applyUrl = (e) => {
    e.preventDefault()
    const trimmed = url.trim()
    if (!/^https?:\/\//.test(trimmed)) return
    onChange({ url: trimmed, source: 'url', ref: null })
    setUrl('')
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="w-40 shrink-0">
        {value ? (
          <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-ink-700 bg-ink-950">
            <Preview image={value} />
            <span className="absolute top-2 left-2">
              <Tag>{value.file ? 'Нове' : (SOURCE_LABEL[value.source] ?? value.source)}</Tag>
            </span>
          </div>
        ) : (
          <DropZone onFiles={([file]) => onChange({ file })} className="aspect-[2/3] w-full">
            <span>Завантажити</span>
          </DropZone>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 text-sm">
        {value && (
          <div className="flex flex-wrap gap-2">
            <DropZone onFiles={([file]) => onChange({ file })} className="flex-row px-3 py-2">
              <span>Замінити файлом</span>
            </DropZone>
            <button type="button" onClick={() => onChange(null)} className={dangerButton}>
              Прибрати оригінал
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyUrl(e)}
            placeholder="або вставте посилання на картинку"
            className={inputClass}
          />
          <button type="button" onClick={applyUrl} disabled={!url.trim()} className={secondaryButton}>
            Взяти
          </button>
        </div>
        {cover && !sameAsCover && (
          <button
            type="button"
            onClick={() => onChange({ url: cover.url, source: cover.source, ref: cover.ref ?? null })}
            className={cn(secondaryButton, 'self-start')}
          >
            Взяти обкладинку проєкту «{project.title.uk}»
          </button>
        )}
        {value?.ref && (
          <a href={value.ref} target="_blank" rel="noreferrer" className="self-start text-xs text-muted hover:text-gold-300">
            Джерело: {value.ref}
          </a>
        )}
      </div>
    </div>
  )
}

function Tag({ children, gold }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[0.7rem] font-bold backdrop-blur-sm',
        gold ? 'bg-gold-400 text-ink-950' : 'bg-ink-950/85 text-bone',
      )}
    >
      {children}
    </span>
  )
}

function IconButton({ label, icon, iconClassName, danger, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-8 place-items-center rounded-sm transition-colors disabled:opacity-25',
        danger ? 'text-red-300 hover:bg-red-400/10' : 'text-muted hover:bg-ink-800 hover:text-bone',
      )}
    >
      <Icon name={icon} className={cn('size-4', iconClassName)} />
    </button>
  )
}

function LeaveDialog({ onStay, onLeave }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-950/80 p-6 backdrop-blur-sm">
      <div role="alertdialog" aria-modal="true" className="flex max-w-sm flex-col gap-4 rounded-lg border border-ink-700 bg-ink-900 p-6">
        <h2 className="text-lg font-semibold">Є незбережені зміни</h2>
        <p className="text-sm text-muted">Якщо піти зі сторінки, їх буде втрачено.</p>
        <div className="flex gap-2">
          <button type="button" onClick={onStay} className={primaryButton}>
            Залишитись
          </button>
          <button type="button" onClick={onLeave} className={secondaryButton}>
            Піти без збереження
          </button>
        </div>
      </div>
    </div>
  )
}
