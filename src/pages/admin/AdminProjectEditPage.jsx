import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useDeleteProject, useProjects, useSaveProject } from '@/features/projects/hooks'
import { useProfile, useTeams } from '@/features/profile/hooks'
import { usePosters } from '@/features/posters/hooks'
import { uniqueSlug } from '@/shared/lib/slugify'
import { linkIcon, serviceLabel } from '@/shared/lib/link-icon'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import {
  BackLink,
  EditorAside,
  Checkbox,
  Field,
  FieldGroup,
  FormSection,
  LeaveDialog,
  SaveBar,
  ToggleChip,
  TypeSelect,
} from './components/form'
import { IconButton, ImageSlot, ImageUrlInput, SingleImagePicker } from './components/media'
import { asideFrame, dangerButton, errorText, inputClass, primaryButton, secondaryButton } from './components/form-styles'
import { useUnsavedGuard } from './components/useUnsavedGuard'
import { PosterImagePicker } from './components/PosterImagePicker'
import { Loader } from '@/shared/ui/Loader'
import { previewUrl } from '@/shared/lib/image'
import { cardImage } from '@/features/projects/lib/project-utils'

const KINDS = [
  { value: 'protagonist', label: 'Головний герой' },
  { value: 'antagonist', label: 'Головний антагоніст' },
  { value: 'narrator', label: 'Оповідач' },
  { value: 'character', label: 'Персонаж' },
  { value: 'supporting', label: 'Другорядні персонажі (група, без фото)' },
]

const EMPTY = {
  id: null,
  title: { uk: '', en: null },
  type: 'anime',
  yearFrom: new Date().getFullYear(),
  yearTo: new Date().getFullYear(),
  teams: ['kaizoku'],
  roles: [],
  notes: null,
  links: [],
  featured: false,
  cover: null,
  posterY: null,
  order: 0,
}

let nextKey = 0
const key = () => `k${nextKey++}`

/** Form state: plain strings and flags, so inputs stay controlled. */
const toDraft = (p) => ({
  id: p.id,
  titleUk: p.title.uk ?? '',
  titleEn: p.title.en ?? '',
  type: p.type ?? '',
  yearFrom: String(p.yearFrom ?? ''),
  yearTo: String(p.yearTo ?? p.yearFrom ?? ''),
  ongoing: p.yearTo === null,
  teams: p.teams ?? [],
  notesUk: p.notes?.uk ?? '',
  notesEn: p.notes?.en ?? '',
  links: (p.links ?? []).map((l) => ({ key: key(), url: l.url })),
  cover: p.cover ?? null,
  posterY: p.posterY ?? null,
  roles: (p.roles ?? []).map((r) => ({
    key: key(),
    nameUk: r.name.uk ?? '',
    nameEn: r.name.en ?? '',
    kind: r.kind ?? 'character',
    lead: Boolean(r.lead),
    image: r.image ? { url: r.image, path: r.imagePath } : null,
  })),
  featured: Boolean(p.featured),
  order: p.order ?? 0,
})

const linkLabel = (url) => ({ telegram: 'telegram', youtube: 'youtube', toloka: 'toloka' })[linkIcon(url)] ?? 'link'

const fromDraft = (d) => {
  const yearFrom = Number(d.yearFrom)
  return {
    id: d.id,
    title: { uk: d.titleUk.trim(), en: d.titleEn.trim() || null },
    type: d.type || null,
    yearFrom,
    yearTo: d.ongoing ? null : Number(d.yearTo) || yearFrom,
    teams: d.teams,
    roles: d.roles.map((r) => ({
      name: { uk: r.nameUk.trim(), en: r.nameEn.trim() || null },
      lead: r.lead,
      kind: r.kind,
      image: r.image?.file ? { file: r.image.file } : (r.image?.url ?? undefined),
      imagePath: r.image?.file ? undefined : r.image?.path,
    })),
    notes: d.notesUk.trim() ? { uk: d.notesUk.trim(), en: d.notesEn.trim() || null } : null,
    links: d.links
      .map((l) => l.url.trim())
      .filter(Boolean)
      .map((url) => ({ label: linkLabel(url), url })),
    featured: d.featured,
    cover: d.cover,
    posterY: d.posterY,
    order: d.order,
  }
}

const isYear = (v) => /^\d{4}$/.test(String(v))

export default function AdminProjectEditPage() {
  const { id } = useParams()
  const { data: projects, isPending } = useProjects()
  if (isPending) return <Loader label="Завантаження..." className="items-start" />

  const isNew = id === 'new'
  const project = isNew ? null : projects?.find((p) => p.id === id)
  if (!isNew && !project) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">Проєкт не знайдено.</p>
        <BackLink to="/admin/projects">Усі проєкти</BackLink>
      </div>
    )
  }
  return <ProjectEditor key={id} project={project} projects={projects ?? []} />
}

function ProjectEditor({ project, projects }) {
  const navigate = useNavigate()
  const save = useSaveProject()
  const remove = useDeleteProject()
  const { data: teams = [] } = useTeams()
  const { data: profile } = useProfile()
  const { data: posters = [] } = usePosters()
  const isNew = !project
  const [draft, setDraft] = useState(() => toDraft(project ?? EMPTY))
  const [saved, setSaved] = useState(false)

  const set = (field, value) => {
    setDraft((d) => ({ ...d, [field]: typeof value === 'function' ? value(d[field]) : value }))
    setSaved(false)
  }

  const result = fromDraft(draft)
  const dirty = JSON.stringify(result) !== JSON.stringify(fromDraft(toDraft(project ?? EMPTY)))
  const errors = [
    !result.title.uk && 'вкажіть назву українською',
    !isYear(draft.yearFrom) && 'рік початку має бути з 4 цифр',
    !draft.ongoing && draft.yearTo && !isYear(draft.yearTo) && 'рік завершення має бути з 4 цифр',
    !draft.ongoing &&
      isYear(draft.yearTo) &&
      Number(draft.yearTo) < Number(draft.yearFrom) &&
      'рік завершення раніше за рік початку',
    result.roles.some((r) => !r.name.uk) && 'у кожної ролі має бути ім’я',
  ].filter(Boolean)
  const busy = save.isPending || remove.isPending
  const { blocker, allowLeave } = useUnsavedGuard(dirty)

  // Hero portraits point at a role by project id + Ukrainian name, so renaming such a role unlinks it.
  const heroNames = new Set((profile?.heroCharacters ?? []).filter((h) => h.projectId === project?.id).map((h) => h.character))

  // Same choice as the site card (ProjectCard); a just-picked file has no url yet, so it is previewed locally.
  const posterImage = posters.find((p) => project && p.projectId === project.id && p.images?.[0]?.url)?.images[0].url
  const coverImage = draft.cover?.file ? previewUrl(draft.cover.file) : draft.cover?.url
  const framedImage = cardImage(draft, posterImage, coverImage)

  const submit = (event) => {
    event.preventDefault()
    if (errors.length || busy) return
    const item = isNew
      ? {
          ...result,
          id: uniqueSlug(result.title.uk, new Set(projects.map((p) => p.id))),
          order: Math.min(0, ...projects.map((p) => p.order ?? 0)) - 1,
        }
      : result
    save.mutate(
      { project: item, previous: project },
      {
        onSuccess: (stored) => {
          setSaved(true)
          if (isNew) {
            allowLeave()
            navigate(`/admin/projects/${stored.id}`, { replace: true })
          } else setDraft(toDraft(stored))
        },
      },
    )
  }

  const destroy = () => {
    if (!window.confirm(`Видалити проєкт «${project.title.uk}»? Обкладинку і фото персонажів теж буде видалено.`)) return
    remove.mutate(project, {
      onSuccess: () => {
        allowLeave()
        navigate('/admin/projects', { replace: true })
      },
    })
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-6">
      <div className="grid items-start gap-6 xl:h-[calc(100dvh-8rem)] xl:grid-cols-[18rem_minmax(0,1fr)] xl:grid-rows-[100%] 2xl:grid-cols-[20rem_minmax(0,1fr)]">
        <EditorAside
          back={<BackLink to="/admin/projects">Усі проєкти</BackLink>}
          heading={isNew ? 'Новий проєкт' : project.title.uk}
          title="Обкладинка"
          hint="Фон картки проєкту на сайті. Завантажена чи вибрана вручну обкладинка показується замість постера Клаптика."
        >
          <SingleImagePicker
            value={draft.cover}
            onChange={(cover) => set('cover', cover)}
            removeLabel="Прибрати обкладинку"
            frameClassName={asideFrame}
            fill
          >
            <PosterImagePicker project={draft} currentUrl={draft.cover?.url} onPick={(cover) => set('cover', cover)} />
          </SingleImagePicker>
        </EditorAside>

        <div className="flex min-w-0 flex-col gap-6 xl:h-full xl:overflow-y-auto xl:overscroll-contain xl:pr-3 xl:pb-2 xl:[scrollbar-width:thin]">
          <FormSection title="Опис">
            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Назва українською *">
                <input value={draft.titleUk} onChange={(e) => set('titleUk', e.target.value)} required className={inputClass} />
              </Field>
              <Field label="Назва англійською" hint="Лише офіційна англійська назва. Якщо не впевнені, залиште порожнім.">
                <input value={draft.titleEn} onChange={(e) => set('titleEn', e.target.value)} className={inputClass} />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <TypeSelect value={draft.type} onChange={(v) => set('type', v)} allowEmpty />
              <Field label="Рік початку *">
                <input
                  inputMode="numeric"
                  maxLength={4}
                  value={draft.yearFrom}
                  onChange={(e) => set('yearFrom', e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Рік завершення">
                <input
                  inputMode="numeric"
                  maxLength={4}
                  value={draft.ongoing ? '' : draft.yearTo}
                  disabled={draft.ongoing}
                  placeholder={draft.ongoing ? 'дотепер' : ''}
                  onChange={(e) => set('yearTo', e.target.value)}
                  className={inputClass}
                />
              </Field>
              <FieldGroup label="Статус">
                <div className="flex h-10 items-center">
                  <Checkbox label="Ще триває" checked={draft.ongoing} onChange={(v) => set('ongoing', v)} />
                </div>
              </FieldGroup>
            </div>

            <FieldGroup label="Команди">
              <div className="flex flex-wrap gap-2">
                {teams.map((team) => (
                  <ToggleChip
                    key={team.id}
                    label={team.name.uk}
                    checked={draft.teams.includes(team.id)}
                    onChange={(on) => set('teams', (list) => (on ? [...list, team.id] : list.filter((t) => t !== team.id)))}
                  />
                ))}
              </div>
            </FieldGroup>

            <div className="grid gap-5 lg:grid-cols-2">
              <Field label="Примітка українською" hint="Напр. «Переклад Клаптика» або «Переклад Клаптика (1-7 серії)».">
                <input value={draft.notesUk} onChange={(e) => set('notesUk', e.target.value)} className={inputClass} />
              </Field>
              <Field label="Примітка англійською">
                <input value={draft.notesEn} onChange={(e) => set('notesEn', e.target.value)} className={inputClass} />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Кадр на картці"
            description="Картка на сайті майже квадратна, тож високий постер обрізається. Перетягніть зображення вгору чи вниз або скористайтеся повзунком, щоб у кадрі було головне."
          >
            <PosterFramer image={framedImage} value={draft.posterY} onChange={(v) => set('posterY', v)} />
          </FormSection>

          <FormSection
            title="Озвучені персонажі"
            description="Праворуч у рядку проєкту, у цьому ж порядку. Фото персонажа бажано вертикальне."
          >
            <RolesEditor roles={draft.roles} heroNames={heroNames} onChange={(fn) => set('roles', fn)} />
          </FormSection>

          <FormSection title="Посилання" description="Telegram, YouTube, Толока... Кнопка з іконкою сервісу підбирається сама.">
            <LinksEditor links={draft.links} onChange={(fn) => set('links', fn)} />
          </FormSection>
        </div>
      </div>

      <SaveBar>
        <button type="submit" disabled={!dirty || errors.length > 0 || busy} className={primaryButton}>
          {save.isPending ? 'Зберігаємо...' : isNew ? 'Створити' : 'Зберегти'}
        </button>
        {!isNew && (
          <button type="button" disabled={!dirty || busy} onClick={() => setDraft(toDraft(project))} className={secondaryButton}>
            Скасувати зміни
          </button>
        )}
        {saved && !dirty && <span className="text-sm text-gold-300">Збережено</span>}
        {dirty && errors.length > 0 && <span className="text-sm text-gold-300">Щоб зберегти: {errors.join(', ')}.</span>}
        {save.isError && <span className="text-sm text-red-300">Не вдалося зберегти: {errorText(save.error)}</span>}
        {remove.isError && <span className="text-sm text-red-300">Не вдалося видалити: {errorText(remove.error)}</span>}
        {!isNew && (
          <button type="button" disabled={busy} onClick={destroy} className={cn(dangerButton, 'ml-auto')}>
            {remove.isPending ? 'Видаляємо...' : 'Видалити проєкт'}
          </button>
        )}
      </SaveBar>

      {blocker.state === 'blocked' && <LeaveDialog onStay={() => blocker.reset()} onLeave={() => blocker.proceed()} />}
    </form>
  )
}

/* ------------------------------------------------------------------ */

const clampPercent = (v) => Math.round(Math.min(100, Math.max(0, v)))

/**
 * Live preview of the site card (same 20:21 crop and bottom shade) with the vertical framing:
 * drag the image or use the slider. `value` = object-position y in %, null = centered.
 */
function PosterFramer({ image, value, onChange }) {
  const y = value ?? 50
  const drag = useRef(null)

  if (!image) {
    return <p className="text-sm text-muted">Спершу додайте обкладинку або завантажте постер Клаптика для цього проєкту.</p>
  }

  const onPointerDown = (e) => {
    const img = e.currentTarget.querySelector('img')
    const frame = e.currentTarget.getBoundingClientRect()
    // Pixels of the image hidden above + below the frame: going from 0% to 100% moves the image by that much.
    const hidden = (img.naturalHeight / img.naturalWidth) * frame.width - frame.height
    if (!(hidden > 1)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startY: e.clientY, startValue: y, hidden }
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const { startY, startValue, hidden } = drag.current
    // Dragging the image down reveals its top, so y goes down.
    onChange(clampPercent(startValue - ((e.clientY - startY) / hidden) * 100))
  }
  const endDrag = () => {
    drag.current = null
  }

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative aspect-[20/21] w-64 shrink-0 cursor-grab touch-none overflow-hidden rounded-2xl border border-ink-700 bg-ink-800 select-none active:cursor-grabbing"
      >
        <img
          src={image}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
          style={{ objectPosition: `50% ${y}%` }}
        />
        {/* Where the title and meta sit on the real card. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink-950 from-45% via-ink-950/90 to-transparent" />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <label className="flex flex-col gap-2 text-sm">
          <span className="flex justify-between text-muted">
            <span>Верх</span>
            <span className="text-bone tabular-nums">{y}%</span>
            <span>Низ</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={y}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full accent-gold-400"
          />
        </label>
        <button type="button" disabled={value === null} onClick={() => onChange(null)} className={secondaryButton}>
          По центру
        </button>
        <p className="text-xs leading-relaxed text-muted">
          Нижню частину картки закриває назва, тож важливе краще тримати у верхніх двох третинах.
        </p>
      </div>
    </div>
  )
}

const moveItem = (list, i, dir) => {
  const next = [...list]
  ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
  return next
}

const addButton =
  'flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-ink-600 text-sm font-medium text-muted transition-colors hover:border-gold-400/60 hover:bg-ink-800/40 hover:text-bone'

function RolesEditor({ roles, heroNames, onChange }) {
  const patch = (i, field, value) => onChange((list) => list.map((r, j) => (j === i ? { ...r, [field]: value } : r)))
  const add = () =>
    onChange((list) => [...list, { key: key(), nameUk: '', nameEn: '', kind: 'character', lead: false, image: null }])

  const lostHero = [...heroNames].filter((name) => !roles.some((r) => r.nameUk.trim() === name))

  return (
    <div className="flex flex-col gap-4">
      {lostHero.length > 0 && (
        <p className="rounded-md border border-gold-500/40 bg-gold-400/10 px-4 py-3 text-sm text-gold-200">
          {lostHero.join(', ')}: цей портрет показується на головному екрані сайту. Після збереження без цієї ролі (або з іншим
          ім’ям) портрет зникне звідти.
        </p>
      )}

      <div className="grid gap-4 2xl:grid-cols-2">
        {roles.map((role, i) => {
          const supporting = role.kind === 'supporting'
          return (
            <div
              key={role.key}
              className="grid animate-fade-up gap-5 rounded-lg border border-ink-700 bg-ink-950/50 p-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:p-5"
            >
              <div className="w-32 sm:w-auto">
                {supporting ? (
                  <div className="grid aspect-[2/3] place-items-center rounded-md border border-ink-700 bg-ink-900 p-3 text-center text-xs text-muted">
                    Група персонажів, без фото
                  </div>
                ) : (
                  <ImageSlot
                    value={role.image}
                    onChange={(image) => patch(i, 'image', image)}
                    emptyLabel="Фото"
                    removeLabel="Прибрати фото"
                  />
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-muted">Роль {i + 1}</span>
                    {role.lead && (
                      <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[0.7rem] font-bold text-ink-950">головна</span>
                    )}
                    {heroNames.has(role.nameUk.trim()) && (
                      <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-[0.7rem] text-gold-300">
                        на головному екрані
                      </span>
                    )}
                  </div>
                  <div className="flex">
                    <IconButton
                      label="Вище"
                      icon="arrowUp"
                      disabled={i === 0}
                      onClick={() => onChange((l) => moveItem(l, i, -1))}
                    />
                    <IconButton
                      label="Нижче"
                      icon="arrowUp"
                      iconClassName="rotate-180"
                      disabled={i === roles.length - 1}
                      onClick={() => onChange((l) => moveItem(l, i, 1))}
                    />
                    <IconButton
                      label="Прибрати роль"
                      icon="close"
                      danger
                      onClick={() => onChange((l) => l.filter((_, j) => j !== i))}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Ім’я українською *">
                    <input value={role.nameUk} onChange={(e) => patch(i, 'nameUk', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Ім’я англійською">
                    <input value={role.nameEn} onChange={(e) => patch(i, 'nameEn', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Тип ролі">
                    <select value={role.kind} onChange={(e) => patch(i, 'kind', e.target.value)} className={inputClass}>
                      {KINDS.map((k) => (
                        <option key={k.value} value={k.value}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <FieldGroup label="Виділення">
                    <div className="flex h-10 items-center">
                      <Checkbox label="Головна роль" checked={role.lead} onChange={(v) => patch(i, 'lead', v)} />
                    </div>
                  </FieldGroup>
                </div>

                {!supporting && (
                  <ImageUrlInput onPick={(image) => patch(i, 'image', image)} placeholder="Фото за посиланням (AniList тощо)" />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {roles.length === 0 && <p className="text-sm text-muted">Ще немає ролей.</p>}
      <button type="button" onClick={add} className={addButton}>
        + Додати роль
      </button>
    </div>
  )
}

function LinksEditor({ links, onChange }) {
  const patch = (i, url) => onChange((list) => list.map((l, j) => (j === i ? { ...l, url } : l)))
  const safeLabel = (url) => {
    try {
      return serviceLabel(url)
    } catch {
      return 'посилання'
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {links.map((link, i) => (
        <div key={link.key} className="flex animate-fade-up items-center gap-2">
          <span className="flex h-10 w-32 shrink-0 items-center gap-2 rounded-md border border-ink-700 bg-ink-800/50 px-3 text-sm text-bone/85">
            <Icon name={linkIcon(link.url)} className="size-4 shrink-0 text-gold-400" />
            <span className="truncate">{link.url.trim() ? safeLabel(link.url.trim()) : 'посилання'}</span>
          </span>
          <input
            type="url"
            value={link.url}
            onChange={(e) => patch(i, e.target.value)}
            placeholder="https://t.me/..."
            className={inputClass}
          />
          <IconButton label="Вище" icon="arrowUp" disabled={i === 0} onClick={() => onChange((l) => moveItem(l, i, -1))} />
          <IconButton label="Прибрати" icon="close" danger onClick={() => onChange((l) => l.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange((list) => [...list, { key: key(), url: '' }])} className={addButton}>
        + Додати посилання
      </button>
    </div>
  )
}
