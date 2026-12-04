import { useProjects } from '@/features/projects/hooks'
import { formatYears } from '@/features/projects/lib/project-utils'
import { AdminTable } from './components/AdminTable'

const missing = <span className="text-gold-500/80">не заповнено</span>

const COLUMNS = [
  { key: 'years', label: 'Роки', render: (p) => formatYears(p, 'дотепер') },
  {
    key: 'title',
    label: 'Назва (UA / EN)',
    render: (p) => (
      <>
        <p className="font-medium">{p.title.uk}</p>
        <p className="text-xs text-muted">{p.title.en ?? missing}</p>
      </>
    ),
  },
  { key: 'type', label: 'Формат', render: (p) => p.type ?? missing },
  { key: 'roles', label: 'Ролі', render: (p) => p.roles.map((r) => r.name.uk + (r.lead ? ' ★' : '')).join(', ') || '–' },
  { key: 'teams', label: 'Команди', render: (p) => p.teams.join(', ') },
  { key: 'featured', label: 'На головній', render: (p) => (p.featured ? '★' : '') },
]

export default function AdminProjectsPage() {
  const { data: projects = [] } = useProjects()
  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-semibold">Озвучення</h1>
      <AdminTable columns={COLUMNS} rows={projects} />
    </div>
  )
}
