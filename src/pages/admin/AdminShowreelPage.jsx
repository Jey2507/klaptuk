import { useState } from 'react'
import { useProfile, useUpdateProfile } from '@/features/profile/hooks'
import { parseYouTubeId, youtubeThumb, youtubeWatchUrl } from '@/features/profile/lib/youtube'
import { cn } from '@/shared/lib/cn'

/** Form state uses plain strings; `toVideo` turns them back into the stored shape. */
const toDraft = (v) => ({
  youtubeId: v.youtubeId,
  titleUk: v.title?.uk ?? '',
  titleEn: v.title?.en ?? '',
  noteUk: v.note?.uk ?? '',
  noteEn: v.note?.en ?? '',
})

const toVideo = (d) => {
  const video = { youtubeId: d.youtubeId, title: { uk: d.titleUk.trim(), en: d.titleEn.trim() || null } }
  if (d.noteUk.trim()) video.note = { uk: d.noteUk.trim(), en: d.noteEn.trim() || null }
  return video
}

const inputClass =
  'w-full rounded-sm border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-bone placeholder:text-muted/60 transition-colors focus:border-gold-400/70 focus:outline-none'

export default function AdminShowreelPage() {
  const { data: profile } = useProfile()
  // Lives here, not in the editor: the editor remounts after a save and the status must survive that.
  const update = useUpdateProfile()
  if (!profile) return null
  // Remount the editor when saved data changes, so the draft starts from it.
  return <ShowreelEditor key={JSON.stringify(profile.showreel ?? [])} saved={profile.showreel ?? []} update={update} />
}

function ShowreelEditor({ saved, update }) {
  const [items, setItems] = useState(() => saved.map(toDraft))
  const [link, setLink] = useState('')
  const [linkError, setLinkError] = useState(null)

  const videos = items.map(toVideo)
  const dirty = JSON.stringify(videos) !== JSON.stringify(saved)
  const invalid = items.some((d) => !d.titleUk.trim())

  const add = (e) => {
    e.preventDefault()
    const id = parseYouTubeId(link)
    if (!id) return setLinkError('Не вдалося знайти відео в цьому посиланні. Вставте посилання з YouTube.')
    if (items.some((d) => d.youtubeId === id)) return setLinkError('Це відео вже є у списку.')
    setItems((list) => [...list, toDraft({ youtubeId: id })])
    setLink('')
    setLinkError(null)
  }

  const patch = (i, field, value) => setItems((list) => list.map((d, j) => (j === i ? { ...d, [field]: value } : d)))
  const remove = (i) => setItems((list) => list.filter((_, j) => j !== i))
  const move = (i, dir) =>
    setItems((list) => {
      const next = [...list]
      ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
      return next
    })

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-semibold">Відео</h1>
      <p className="mt-2 text-sm text-muted">
        Плеєр на головній одразу під шапкою. Перше відео у списку відкривається першим, решта йдуть у плейлист.
      </p>

      <form onSubmit={add} className="mt-8 rounded-sm border border-ink-700 bg-ink-900 p-5">
        <label htmlFor="yt-link" className="text-sm font-semibold">
          Додати відео
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="yt-link"
            value={link}
            onChange={(e) => {
              setLink(e.target.value)
              setLinkError(null)
            }}
            placeholder="https://www.youtube.com/watch?v=... або https://youtu.be/..."
            className={inputClass}
          />
          <button
            type="submit"
            disabled={!link.trim()}
            className="shrink-0 rounded-sm bg-gold-400 px-4 py-2 text-sm font-semibold text-ink-950 transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Додати
          </button>
        </div>
        {linkError && <p className="mt-2 text-sm text-red-300">{linkError}</p>}
      </form>

      {items.length === 0 ? (
        <p className="mt-8 text-sm text-muted">Список порожній, блок з відео на сайті сховано.</p>
      ) : (
        <ol className="mt-8 flex flex-col gap-4">
          {items.map((d, i) => (
            <li key={d.youtubeId} className="animate-fade-up rounded-sm border border-ink-700 bg-ink-900 p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <a
                  href={youtubeWatchUrl(d.youtubeId)}
                  target="_blank"
                  rel="noreferrer"
                  className="relative block shrink-0 sm:w-48"
                  title="Відкрити на YouTube"
                >
                  <img src={youtubeThumb(d.youtubeId)} alt="" className="aspect-video w-full rounded-sm object-cover" />
                  {i === 0 && (
                    <span className="absolute top-1.5 left-1.5 rounded-sm bg-gold-400 px-1.5 py-0.5 text-xs font-semibold text-ink-950">
                      Головне
                    </span>
                  )}
                </a>

                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Field label="Назва (UA) *" value={d.titleUk} onChange={(v) => patch(i, 'titleUk', v)} invalid={!d.titleUk.trim()} />
                  <Field label="Назва (EN)" value={d.titleEn} onChange={(v) => patch(i, 'titleEn', v)} hint="Порожньо = показати українську" />
                  <Field label="Підпис (UA)" value={d.noteUk} onChange={(v) => patch(i, 'noteUk', v)} hint="Напр. роль чи команда" />
                  <Field label="Підпис (EN)" value={d.noteEn} onChange={(v) => patch(i, 'noteEn', v)} />
                </div>

                <div className="flex gap-1 sm:flex-col">
                  <IconButton label="Вище" disabled={i === 0} onClick={() => move(i, -1)}>↑</IconButton>
                  <IconButton label="Нижче" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</IconButton>
                  <IconButton label="Видалити" onClick={() => remove(i)} danger>✕</IconButton>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-3 border-t border-ink-700 bg-ink-950/90 py-4 backdrop-blur">
        <button
          type="button"
          disabled={!dirty || invalid || update.isPending}
          onClick={() => update.mutate({ showreel: videos })}
          className="rounded-sm bg-gold-400 px-5 py-2 text-sm font-semibold text-ink-950 transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {update.isPending ? 'Зберігаю...' : 'Зберегти'}
        </button>
        <button
          type="button"
          disabled={!dirty}
          onClick={() => setItems(saved.map(toDraft))}
          className="rounded-sm border border-ink-700 px-4 py-2 text-sm text-muted transition-colors hover:text-bone disabled:opacity-40"
        >
          Скасувати зміни
        </button>
        <p className="text-sm text-muted">
          {invalid
            ? 'Заповніть українську назву для кожного відео.'
            : dirty
              ? 'Є незбережені зміни.'
              : update.isSuccess
                ? 'Збережено.'
                : null}
        </p>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, hint, invalid }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-muted">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, invalid && 'border-red-400/60')} />
      {hint && <span className="text-xs text-muted/70">{hint}</span>}
    </label>
  )
}

function IconButton({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-8 place-items-center rounded-sm border border-ink-700 text-sm transition-colors disabled:opacity-30',
        danger ? 'text-red-300 hover:border-red-400/60' : 'text-muted hover:border-ink-600 hover:text-bone',
      )}
    >
      {children}
    </button>
  )
}
