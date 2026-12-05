import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useProjects } from '@/features/projects/hooks'
import { useTeams } from '@/features/profile/hooks'
import { filterProjects, formatYears, groupByYear } from '@/features/projects/lib/project-utils'
import { Icon } from '@/shared/ui/Icon'
import { SearchInput, Segmented } from './components/form'
import { primaryButton } from './components/form-styles'
import { Loader } from '@/shared/ui/Loader'
import { Img } from '@/shared/ui/Img'

export default function AdminProjectsPage() {
  const { data: projects = [], isPending } = useProjects()
  const { byId: teamsById } = useTeams()
  const [query, setQuery] = useState('')
  const [onlyIncomplete, setOnlyIncomplete] = useState(false)

  const incomplete = (p) => !p.cover || !p.title.en || p.roles.some((r) => !r.image && r.kind !== 'supporting')
  const visible = filterProjects(projects, { query }).filter((p) => !onlyIncomplete || incomplete(p))

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold">Озвучення</h1>
          <p className="text-sm text-muted">{projects.length} проєктів. На сайті вони йдуть за роком початку, найновіші вгорі.</p>
        </div>
        <Link to="/admin/projects/new" className={primaryButton}>
          + Додати проєкт
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Пошук за назвою або персонажем"
          className="max-w-sm"
        />
        <Segmented
          label="Фільтр"
          value={onlyIncomplete ? 'incomplete' : 'all'}
          onChange={(v) => setOnlyIncomplete(v === 'incomplete')}
          options={[
            { value: 'all', label: 'Усі', count: projects.length },
            { value: 'incomplete', label: 'Незаповнені', count: projects.filter(incomplete).length },
          ]}
        />
      </div>

      {isPending && <Loader label="Завантаження..." className="items-start" />}
      {!isPending && !visible.length && <p className="text-sm text-muted">Нічого не знайдено.</p>}

      {groupByYear(visible).map(([year, items]) => (
        <section key={year} className="flex flex-col gap-2">
          <h2 className="text-sm font-bold text-gold-400">{year}</h2>
          <ul className="divide-y divide-ink-700 overflow-hidden rounded-lg border border-ink-700 bg-ink-900">
            {items.map((project) => (
              <ProjectItem key={project.id} project={project} teamsById={teamsById} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function ProjectItem({ project, teamsById }) {
  const { t } = useTranslation()
  const missingPhotos = project.roles.filter((r) => !r.image && r.kind !== 'supporting').length
  const meta = [
    formatYears(project, 'дотепер'),
    project.type && t(`types.${project.type}`, { lng: 'uk' }),
    project.teams.map((id) => teamsById[id]?.name.uk ?? id).join(' × '),
  ].filter(Boolean)

  return (
    <li>
      <Link
        to={`/admin/projects/${project.id}`}
        className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-ink-800/60"
      >
        <div className="aspect-[2/3] w-10 shrink-0 overflow-hidden rounded-sm border border-ink-700 bg-ink-950">
          {project.cover ? (
            <Img src={project.cover.url} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-muted/60">
              <Icon name="mic" className="size-4" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{project.title.uk}</p>
          <p className="truncate text-xs text-muted">{meta.join(' · ')}</p>
        </div>
        <div className="hidden min-w-0 shrink text-right text-xs text-muted md:block">
          {project.roles.map((r) => r.name.uk + (r.lead ? ' ★' : '')).join(', ')}
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-1">
          {!project.cover && <Missing>обкладинка</Missing>}
          {!project.title.en && <Missing>EN назва</Missing>}
          {missingPhotos > 0 && <Missing>фото: {missingPhotos}</Missing>}
        </div>
      </Link>
    </li>
  )
}

function Missing({ children }) {
  return <span className="rounded-full bg-gold-400/15 px-2 py-0.5 text-[0.7rem] whitespace-nowrap text-gold-300">{children}</span>
}
