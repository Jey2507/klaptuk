import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useDeletePoster, usePosters, useSavePoster } from '@/features/posters/hooks'
import { useProjects } from '@/features/projects/hooks'
import { uniqueSlug } from '@/shared/lib/slugify'
import { cn } from '@/shared/lib/cn'
import {
  BackLink,
  EditorAside,
  Field,
  FieldGroup,
  FormSection,
  LeaveDialog,
  SaveBar,
  Segmented,
  ToggleChip,
  TypeSelect,
} from './components/form'
import { DropZone, IconButton, ImagePreview, SingleImagePicker, Tag } from './components/media'
import { useUnsavedGuard } from './components/useUnsavedGuard'
import { LogoSpotEditor } from './components/LogoSpotEditor'
import { asideFrame, dangerButton, errorText, inputClass, primaryButton, secondaryButton } from './components/form-styles'
import { Loader } from '@/shared/ui/Loader'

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

/** inputClass without its fixed height, for multi-line text. */
const textareaClass = `${inputClass.replace('h-10 ', '')} py-2.5 leading-relaxed`

const HUNT_LEVELS = [
  { value: 'easy', label: 'Легко (зелений)' },
  { value: 'medium', label: 'Середньо (жовтий)' },
  { value: 'hard', label: 'Складно (червоний)' },
]

/** Form state: strings instead of nulls, so inputs stay controlled. */
const toDraft = (p) => ({
  ...p,
  titleUk: p.title.uk ?? '',
  titleEn: p.title.en ?? '',
  sourceUrl: p.sourceUrl ?? '',
  projectId: p.projectId ?? '',
  huntOn: Boolean(p.logoHunt),
  hadHunt: p.logoHunt !== undefined,
  huntLevel: p.logoHunt?.level ?? 'medium',
  huntNoteUk: p.logoHunt?.note?.uk ?? '',
  huntNoteEn: p.logoHunt?.note?.en ?? '',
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
  // Sent only once the game was ever on, so saving still works before 0006_poster_logo_hunt.sql is applied.
  ...((d.huntOn || d.hadHunt) && {
    logoHunt: d.huntOn
      ? { level: d.huntLevel, note: { uk: d.huntNoteUk.trim() || null, en: d.huntNoteEn.trim() || null } }
      : null,
  }),
  order: d.order,
})

export default function AdminPosterEditPage() {
  const { id } = useParams()
  const { data: posters, isPending } = usePosters()
  if (isPending) return <Loader label="Завантаження..." className="items-start" />

  const isNew = id === 'new'
  const poster = isNew ? null : posters?.find((p) => p.id === id)
  if (!isNew && !poster) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">Постер не знайдено.</p>
        <BackLink to="/admin/posters">Усі постери</BackLink>
      </div>
    )
  }
  return <PosterEditor key={id} poster={poster} posters={posters ?? []} />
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

  const { blocker, allowLeave } = useUnsavedGuard(dirty)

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
            allowLeave()
            navigate(`/admin/posters/${stored.id}`, { replace: true })
          } else setDraft(toDraft(stored))
        },
      },
    )
  }

  const destroy = () => {
    if (!window.confirm(`Видалити постер «${poster.title.uk}»? Його зображення теж буде видалено.`)) return
    remove.mutate(poster, {
      onSuccess: () => {
        allowLeave()
        navigate('/admin/posters', { replace: true })
      },
    })
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-6">
      <div className="grid items-start gap-6 xl:h-[calc(100dvh-8rem)] xl:grid-cols-[18rem_minmax(0,1fr)] xl:grid-rows-[100%] 2xl:grid-cols-[20rem_minmax(0,1fr)]">
        <EditorAside
          back={<BackLink to="/admin/posters">Усі постери</BackLink>}
          heading={isNew ? 'Новий постер' : poster.title.uk}
          title="Оригінал"
          hint="Для порівняння у вікні постера."
        >
          <OriginalPicker value={draft.original} project={project} onChange={(original) => set('original', original)} />
        </EditorAside>

        <div className="flex min-w-0 flex-col gap-6 xl:h-full xl:overflow-y-auto xl:overscroll-contain xl:pr-3 xl:pb-2 xl:[scrollbar-width:thin]">
          <FormSection title="Зображення" description="Версії Клаптика. Перша показується на сайті, решта у вікні постера.">
            <ImageList
              images={draft.images}
              hunt={draft.huntOn}
              title={draft.titleUk}
              onChange={(images) => set('images', images)}
            />
          </FormSection>

          <FormSection
            title="Міні-гра «Де лого?»"
            description="Постер отримає клаптик зі знаком питання. Глядачі тицяють по постеру на весь екран, знайдене лого обводиться червоним."
          >
            <ToggleChip label="Увімкнути гру для цього постера" checked={draft.huntOn} onChange={(v) => set('huntOn', v)} />
            {draft.huntOn && (
              <div className="flex animate-fade-up flex-col gap-5">
                <FieldGroup label="Складність" hint="Колір клаптика на сайті.">
                  <Segmented label="Складність" options={HUNT_LEVELS} value={draft.huntLevel} onChange={(v) => set('huntLevel', v)} />
                </FieldGroup>
                <div className="grid gap-5 lg:grid-cols-2">
                  <Field label="Текст «Де лого?» українською" hint="Цікаве про постер і схований лого. Відкривається під кнопкою «Де лого?».">
                    <textarea
                      rows={5}
                      value={draft.huntNoteUk}
                      onChange={(e) => set('huntNoteUk', e.target.value)}
                      className={textareaClass}
                    />
                  </Field>
                  <Field label="Текст англійською" hint="Порожньо = на англ. версії сайту буде український.">
                    <textarea
                      rows={5}
                      value={draft.huntNoteEn}
                      onChange={(e) => set('huntNoteEn', e.target.value)}
                      className={textareaClass}
                    />
                  </Field>
                </div>
                <p className="text-sm text-muted">
                  Де саме сховано лого, позначте кнопкою «Позначити лого» під кожною версією вище. Лого може бути кілька, у
                  кожній версії свої.
                </p>
              </div>
            )}
          </FormSection>

          <FormSection title="Опис">
            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Назва українською *">
                <input value={draft.titleUk} onChange={(e) => set('titleUk', e.target.value)} required className={inputClass} />
              </Field>
              <Field
                label="Назва англійською"
                hint="Офіційна англійська назва, якщо є. Порожньо = на англ. версії сайту буде українська."
              >
                <input value={draft.titleEn} onChange={(e) => set('titleEn', e.target.value)} className={inputClass} />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <TypeSelect value={draft.type} onChange={(v) => set('type', v)} />
              <Field label="Кількість версій" hint="Не менше, ніж завантажено.">
                <input
                  type="number"
                  min={1}
                  value={draft.count}
                  onChange={(e) => set('count', e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Проєкт озвучення" hint="Якщо Клаптик також озвучував цей тайтл." className="sm:col-span-2">
                <select value={draft.projectId} onChange={(e) => set('projectId', e.target.value)} className={inputClass}>
                  <option value="">Не пов'язано</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title.uk} ({p.yearFrom})
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Посилання на публікацію" hint="Пост у Telegram, де вийшов постер.">
                <input
                  type="url"
                  value={draft.sourceUrl}
                  onChange={(e) => set('sourceUrl', e.target.value)}
                  placeholder="https://t.me/..."
                  className={inputClass}
                />
              </Field>
              <FieldGroup label="Позначки">
                <div className="flex flex-wrap gap-2">
                  <ToggleChip label="Допомога з постером" checked={draft.assist} onChange={(v) => set('assist', v)} />
                  <ToggleChip label="На замовлення" checked={draft.commission} onChange={(v) => set('commission', v)} />
                </div>
              </FieldGroup>
            </div>
          </FormSection>
        </div>
      </div>

      <SaveBar>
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
      </SaveBar>

      {blocker.state === 'blocked' && <LeaveDialog onStay={() => blocker.reset()} onLeave={() => blocker.proceed()} />}
    </form>
  )
}

function ImageList({ images, hunt, title, onChange }) {
  const [marking, setMarking] = useState(null)
  const add = (files) => onChange([...images, ...files.map((file) => ({ file }))])
  const removeAt = (i) => onChange(images.filter((_, j) => j !== i))
  const move = (i, dir) => {
    const next = [...images]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    onChange(next)
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
      {images.map((image, i) => (
        <li key={image.path ?? image.url ?? image.file.name + i} className="flex animate-fade-up flex-col gap-2">
          <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-ink-700 bg-ink-950">
            <ImagePreview image={image} />
            <span className="absolute top-2 left-2 flex gap-1">
              {i === 0 && <Tag gold>Головна</Tag>}
              {image.file && <Tag>Нове</Tag>}
              {hunt && image.logos?.length > 0 && <Tag>Лого: {image.logos.length}</Tag>}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-0.5">
              <IconButton
                label="Лівіше"
                icon="arrowUp"
                iconClassName="-rotate-90"
                disabled={i === 0}
                onClick={() => move(i, -1)}
              />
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
          {hunt && (
            <button type="button" onClick={() => setMarking(i)} className={cn(secondaryButton, 'w-full')}>
              {image.logos?.length ? `Лого: ${image.logos.length}` : 'Позначити лого'}
            </button>
          )}
        </li>
      ))}
      <li>
        <DropZone multiple onFiles={add} className="aspect-[2/3] w-full">
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">Додати зображення</span>
            <span className="text-xs text-muted/70">або перетягніть сюди</span>
          </span>
        </DropZone>
      </li>
      {marking != null && images[marking] && (
        <LogoSpotEditor
          image={images[marking]}
          title={title}
          onClose={() => setMarking(null)}
          onSave={(logos) => {
            const index = marking
            onChange(
              images.map((image, j) => {
                if (j !== index) return image
                const rest = Object.fromEntries(Object.entries(image).filter(([key]) => key !== 'logos'))
                return logos.length ? { ...rest, logos } : rest
              }),
            )
          }}
        />
      )}
    </ul>
  )
}

function OriginalPicker({ value, project, onChange }) {
  const cover = project?.cover
  return (
    <SingleImagePicker value={value} onChange={onChange} removeLabel="Прибрати оригінал" frameClassName={asideFrame} fill>
      {cover && value?.url !== cover.url && (
        <button
          type="button"
          onClick={() => onChange({ url: cover.url, source: cover.source, ref: cover.ref ?? null })}
          className={cn(secondaryButton, 'w-full')}
          title={`Обкладинка проєкту «${project.title.uk}»`}
        >
          Взяти обкладинку проєкту
        </button>
      )}
    </SingleImagePicker>
  )
}
