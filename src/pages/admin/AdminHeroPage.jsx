import { useEffect, useRef, useState } from 'react'
import { useProfile, useSaveHeroCharacters } from '@/features/profile/hooks'
import { HERO_LIMIT } from '@/features/profile/api'
import { useProjects } from '@/features/projects/hooks'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { LeaveDialog, SaveBar } from './components/form'
import { DropZone, IconButton, ImagePreview, Tag } from './components/media'
import { errorText, inputClass, primaryButton, secondaryButton } from './components/form-styles'
import { useUnsavedGuard } from './components/useUnsavedGuard'
import { Loader } from '@/shared/ui/Loader'
import { Img } from '@/shared/ui/Img'

const keyOf = (p) => `${p.projectId}::${p.character}`

/** Staggered tops like the hero: middle of every 3 (sm), every second card when all 6 are in one row (lg). */
const offset = (i) => cn(i % 3 === 1 && 'sm:mt-6', i % 3 === 1 && i % 2 === 0 && 'lg:mt-0', i % 2 === 1 && 'lg:mt-6')

/** Stored pick -> comparable form (pending files compare by identity, stored images by url). */
const normalize = (picks) =>
  picks.map(({ projectId, character, image }) => ({
    projectId,
    character,
    ...(image && { image: image.file ? { file: image.file.name + image.file.size } : { url: image.url } }),
  }))

export default function AdminHeroPage() {
  const { data: profile, isPending } = useProfile()
  const { data: projects = [] } = useProjects()
  const save = useSaveHeroCharacters()
  if (isPending || !profile) return <Loader label="Завантаження..." className="items-start" />
  const saved = profile.heroCharacters ?? []
  // Remount after a save, so the draft starts from what is stored.
  return <HeroEditor key={JSON.stringify(saved)} saved={saved} projects={projects} save={save} />
}

function HeroEditor({ saved, projects, save }) {
  const [picks, setPicks] = useState(saved)
  const [picker, setPicker] = useState(null) // null | { index } (index === picks.length = add)

  const dirty = JSON.stringify(normalize(picks)) !== JSON.stringify(normalize(saved))
  const { blocker } = useUnsavedGuard(dirty)

  const resolve = (pick) => {
    const project = projects.find((p) => p.id === pick.projectId)
    const role = project?.roles.find((r) => r.name.uk === pick.character)
    return { project, role }
  }
  const broken = picks.filter((p) => !resolve(p).role)
  const noPhoto = picks.filter((p) => resolve(p).role && !p.image && !resolve(p).role.image)

  const update = (i, patch) => setPicks((list) => list.map((p, j) => (j === i ? { ...p, ...patch } : p)))
  const move = (i, dir) =>
    setPicks((list) => {
      const next = [...list]
      ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
      return next
    })
  const choose = (projectId, character) => {
    const index = picker.index
    setPicks((list) => {
      const next = [...list]
      next[index] = { projectId, character }
      return next
    })
    setPicker(null)
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold">Головний екран</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Портрети персонажів праворуч від імені на першому екрані сайту, у тому ж порядку (до {HERO_LIMIT}). За замовчуванням
          береться фото ролі з проєкту. Можна поставити окреме фото лише для головного екрана, фото в проєкті від цього не
          зміниться.
        </p>
      </header>

      {broken.length > 0 && (
        <p className="max-w-3xl rounded-md border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          Не знайдено роль: {broken.map((p) => p.character).join(', ')}. Ймовірно, її перейменували або прибрали в проєкті. Такі
          портрети на сайті не показуються, замініть персонажа.
        </p>
      )}
      {noPhoto.length > 0 && (
        <p className="max-w-3xl rounded-md border border-gold-500/40 bg-gold-400/10 px-4 py-3 text-sm text-gold-200">
          Без фото: {noPhoto.map((p) => p.character).join(', ')}. Завантажте фото, інакше портрет на сайті не з’явиться.
        </p>
      )}

      <ul className="grid w-full grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
        {picks.map((pick, i) => (
          <HeroSlot
            key={keyOf(pick)}
            pick={pick}
            index={i}
            {...resolve(pick)}
            isFirst={i === 0}
            isLast={i === picks.length - 1}
            onMove={(dir) => move(i, dir)}
            onPhoto={(image) => update(i, { image })}
            onChange={() => setPicker({ index: i })}
            onRemove={() => setPicks((list) => list.filter((_, j) => j !== i))}
          />
        ))}
        {picks.length < HERO_LIMIT && (
          <li className={offset(picks.length)}>
            <button
              type="button"
              onClick={() => setPicker({ index: picks.length })}
              className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-ink-600 text-sm text-muted transition-colors hover:border-gold-400/60 hover:bg-ink-800/40 hover:text-bone"
            >
              <span className="text-2xl leading-none">+</span>
              Додати персонажа
            </button>
          </li>
        )}
      </ul>

      <SaveBar>
        <button
          type="button"
          disabled={!dirty || save.isPending}
          onClick={() => save.mutate({ picks, previous: saved })}
          className={primaryButton}
        >
          {save.isPending ? 'Зберігаємо...' : 'Зберегти'}
        </button>
        <button type="button" disabled={!dirty || save.isPending} onClick={() => setPicks(saved)} className={secondaryButton}>
          Скасувати зміни
        </button>
        {save.isSuccess && !dirty && <span className="text-sm text-gold-300">Збережено</span>}
        {save.isError && <span className="text-sm text-red-300">Не вдалося зберегти: {errorText(save.error)}</span>}
      </SaveBar>

      {picker && (
        <CharacterPicker
          projects={projects}
          taken={new Set(picks.filter((_, j) => j !== picker.index).map(keyOf))}
          onPick={choose}
          onClose={() => setPicker(null)}
        />
      )}
      {blocker.state === 'blocked' && <LeaveDialog onStay={() => blocker.reset()} onLeave={() => blocker.proceed()} />}
    </div>
  )
}

function HeroSlot({ pick, index, project, role, isFirst, isLast, onMove, onPhoto, onChange, onRemove }) {
  const image = pick.image ?? (role?.image ? { url: role.image } : null)
  return (
    // Middle column sits lower, like the hero on the site.
    <li className={cn('flex animate-fade-up flex-col gap-2', offset(index))}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-ink-700 bg-ink-800">
        {image ? (
          <div className="size-full [&_img]:object-top">
            <ImagePreview image={image} alt={pick.character} />
          </div>
        ) : (
          <div className="grid size-full place-items-center p-3 text-center text-xs text-muted">Немає фото</div>
        )}
        <span className="absolute top-2 left-2 flex gap-1">
          {pick.image && <Tag gold>{pick.image.file ? 'нове фото' : 'своє фото'}</Tag>}
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950 from-35% via-ink-950/75 to-transparent px-2.5 pt-10 pb-2.5">
          <p className="text-sm leading-tight font-semibold">{pick.character}</p>
          <p className="truncate text-[0.7rem] text-bone/70">{project?.title.uk ?? 'проєкт не знайдено'}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex">
          <IconButton label="Раніше" icon="arrowUp" iconClassName="-rotate-90" disabled={isFirst} onClick={() => onMove(-1)} />
          <IconButton label="Пізніше" icon="arrowUp" iconClassName="rotate-90" disabled={isLast} onClick={() => onMove(1)} />
        </div>
        <IconButton label="Прибрати з головного екрана" icon="close" danger onClick={onRemove} />
      </div>
      <DropZone compact onFiles={([file]) => onPhoto({ file })}>
        <span>{pick.image ? 'Інше фото' : 'Своє фото'}</span>
      </DropZone>
      <div className="flex flex-col gap-1">
        {pick.image && role?.image && (
          <button
            type="button"
            onClick={() => onPhoto(undefined)}
            className="text-xs text-muted transition-colors hover:text-bone"
          >
            Повернути фото з проєкту
          </button>
        )}
        <button type="button" onClick={onChange} className="text-xs text-muted transition-colors hover:text-gold-300">
          Змінити персонажа
        </button>
      </div>
    </li>
  )
}

/** Modal list of every role in every project, with search. */
function CharacterPicker({ projects, taken, onPick, onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const q = query.trim().toLowerCase()
  const options = projects
    .flatMap((project) =>
      project.roles
        .filter((r) => r.kind !== 'supporting')
        .map((role) => ({ project, role, key: `${project.id}::${role.name.uk}` })),
    )
    .filter(({ project, role }) =>
      !q
        ? true
        : [role.name.uk, role.name.en, project.title.uk, project.title.en].filter(Boolean).join(' ').toLowerCase().includes(q),
    )
    // Characters with a photo first: they work in the hero without extra steps.
    .sort((a, b) => Number(Boolean(b.role.image)) - Number(Boolean(a.role.image)))

  return (
    <div
      className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-ink-950/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Вибір персонажа"
        className="flex max-h-[85dvh] w-full max-w-2xl animate-fade-up flex-col gap-4 rounded-xl border border-ink-700 bg-ink-900 p-5"
      >
        <div className="flex shrink-0 items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Вибір персонажа</h2>
          <IconButton label="Закрити" icon="close" onClick={onClose} />
        </div>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ім’я персонажа або назва проєкту"
          className={cn(inputClass, 'shrink-0')}
        />
        <ul className="-mx-2 flex flex-col overflow-y-auto">
          {options.map(({ project, role, key }) => {
            const isTaken = taken.has(key)
            return (
              <li key={key}>
                <button
                  type="button"
                  disabled={isTaken}
                  onClick={() => onPick(project.id, role.name.uk)}
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-ink-800 disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <span className="aspect-[3/4] w-10 shrink-0 overflow-hidden rounded-sm border border-ink-700 bg-ink-800">
                    {role.image ? (
                      <Img src={role.image} alt="" loading="lazy" className="size-full object-cover object-top" />
                    ) : (
                      <span className="grid size-full place-items-center text-muted/60">
                        <Icon name="mic" className="size-4" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {role.name.uk}
                      {role.lead && <span className="ml-2 text-xs text-gold-400">головна роль</span>}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {project.title.uk} ({project.yearFrom})
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{isTaken ? 'вже є' : !role.image ? 'без фото' : ''}</span>
                </button>
              </li>
            )
          })}
          {!options.length && <li className="px-2 py-4 text-sm text-muted">Нічого не знайдено.</li>}
        </ul>
      </div>
    </div>
  )
}
