import { Link } from 'react-router'
import { usePages } from '@/features/pages/hooks'
import { countPosterImages, usePosters } from '@/features/posters/hooks'
import { useProjects } from '@/features/projects/hooks'

export default function AdminDashboardPage() {
  const { data: projects = [] } = useProjects()
  const { data: posters = [] } = usePosters()
  const { data: pages = [] } = usePages()

  const cards = [
    { to: '/admin/projects', label: 'Озвучених проєктів', value: projects.length },
    { to: '/admin/posters', label: 'Постерів', value: countPosterImages(posters) },
    { to: '/admin/posters', label: 'Постерів без зображення', value: posters.filter((p) => !p.images?.length).length },
    { to: '/admin/projects', label: 'Проєктів без англ. назви', value: projects.filter((p) => !p.title.en).length },
    { to: '/admin/pages', label: 'Додаткових сторінок', value: pages.length },
  ]

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Огляд</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <li key={card.label}>
            <Link to={card.to} className="block rounded-sm border border-ink-700 bg-ink-900 p-5 transition-colors hover:border-gold-500/50">
              <p className="font-display text-3xl font-bold text-gold-400">{card.value}</p>
              <p className="mt-1 text-sm text-muted">{card.label}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
