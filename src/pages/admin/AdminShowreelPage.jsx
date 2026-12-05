import { useState } from 'react'
import { useProfile, useUpdateProfile } from '@/features/profile/hooks'
import { parseYouTubeId, youtubeThumb, youtubeWatchUrl } from '@/features/profile/lib/youtube'
import { cn } from '@/shared/lib/cn'
import { Field, FormSection, LeaveDialog, SaveBar } from './components/form'
import { IconButton } from './components/media'
import { errorText, inputClass, primaryButton, secondaryButton } from './components/form-styles'
import { useUnsavedGuard } from './components/useUnsavedGuard'
import { Img } from '@/shared/ui/Img'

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
  // Compare in the same shape: Postgres jsonb returns object keys in its own order, so raw `saved` never matches.
  const dirty = JSON.stringify(videos) !== JSON.stringify(saved.map(toDraft).map(toVideo))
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

  const { blocker } = useUnsavedGuard(dirty)

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold">Відео</h1>
        <p className="text-sm text-muted">
          Плеєр на головній одразу під шапкою. Перше відео у списку відкривається першим, решта йдуть у плейлист.
        </p>
      </header>

      <FormSection title="Додати відео" description="Вставте посилання на відео з YouTube.">
        <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
          <input
            aria-label="Посилання на YouTube"
            value={link}
            onChange={(e) => {
              setLink(e.target.value)
              setLinkError(null)
            }}
            placeholder="https://www.youtube.com/watch?v=... або https://youtu.be/..."
            className={inputClass}
          />
          <button type="submit" disabled={!link.trim()} className={cn(primaryButton, 'shrink-0')}>
            Додати
          </button>
        </form>
        {linkError && <p className="text-sm text-red-300">{linkError}</p>}
      </FormSection>

      {items.length === 0 ? (
        <p className="text-sm text-muted">Список порожній, блок з відео на сайті сховано.</p>
      ) : (
        <ol className="grid gap-4 2xl:grid-cols-2">
          {items.map((d, i) => (
            <li
              key={d.youtubeId}
              className="grid animate-fade-up gap-5 rounded-xl border border-ink-700 bg-ink-900 p-5 md:grid-cols-[16rem_minmax(0,1fr)_auto]"
            >
              <a
                href={youtubeWatchUrl(d.youtubeId)}
                target="_blank"
                rel="noreferrer"
                className="relative block self-start overflow-hidden rounded-md border border-ink-700"
                title="Відкрити на YouTube"
              >
                <Img src={youtubeThumb(d.youtubeId)} alt="" className="aspect-video w-full object-cover" />
                <span className="absolute top-2 left-2 rounded-full bg-ink-950/85 px-2 py-0.5 text-[0.7rem] font-bold text-bone">
                  {i === 0 ? <span className="text-gold-400">Головне</span> : `#${i + 1}`}
                </span>
              </a>

              <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                <Field label="Назва українською *">
                  <input
                    value={d.titleUk}
                    onChange={(e) => patch(i, 'titleUk', e.target.value)}
                    className={cn(inputClass, !d.titleUk.trim() && 'border-red-400/60')}
                  />
                </Field>
                <Field label="Назва англійською" hint="Порожньо = показати українську.">
                  <input value={d.titleEn} onChange={(e) => patch(i, 'titleEn', e.target.value)} className={inputClass} />
                </Field>
                <Field label="Підпис українською" hint="Напр. роль чи команда.">
                  <input value={d.noteUk} onChange={(e) => patch(i, 'noteUk', e.target.value)} className={inputClass} />
                </Field>
                <Field label="Підпис англійською">
                  <input value={d.noteEn} onChange={(e) => patch(i, 'noteEn', e.target.value)} className={inputClass} />
                </Field>
              </div>

              <div className="flex gap-1 md:flex-col">
                <IconButton label="Вище" icon="arrowUp" disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton
                  label="Нижче"
                  icon="arrowUp"
                  iconClassName="rotate-180"
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                />
                <IconButton label="Прибрати відео" icon="close" danger onClick={() => remove(i)} />
              </div>
            </li>
          ))}
        </ol>
      )}

      <SaveBar>
        <button
          type="button"
          disabled={!dirty || invalid || update.isPending}
          onClick={() => update.mutate({ showreel: videos })}
          className={primaryButton}
        >
          {update.isPending ? 'Зберігаємо...' : 'Зберегти'}
        </button>
        <button
          type="button"
          disabled={!dirty || update.isPending}
          onClick={() => setItems(saved.map(toDraft))}
          className={secondaryButton}
        >
          Скасувати зміни
        </button>
        {invalid && <span className="text-sm text-gold-300">Заповніть українську назву для кожного відео.</span>}
        {!invalid && dirty && <span className="text-sm text-muted">Є незбережені зміни.</span>}
        {!dirty && update.isSuccess && <span className="text-sm text-gold-300">Збережено</span>}
        {update.isError && <span className="text-sm text-red-300">Не вдалося зберегти: {errorText(update.error)}</span>}
      </SaveBar>

      {blocker.state === 'blocked' && <LeaveDialog onStay={() => blocker.reset()} onLeave={() => blocker.proceed()} />}
    </div>
  )
}
