import { Link } from 'react-router'
import { useProfile } from '@/features/profile/hooks'
import { countPosterImages, usePosters } from '@/features/posters/hooks'
import { useProjects } from '@/features/projects/hooks'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'

const HERO_MAX = 6

export default function AdminDashboardPage() {
  const { data: projects = [] } = useProjects()
  const { data: posters = [] } = usePosters()
  const { data: profile } = useProfile()

  const roles = projects.flatMap((p) => p.roles ?? [])
  const heroCount = profile?.heroCharacters?.length ?? 0
  const videoCount = profile?.showreel?.length ?? 0

  const stats = [
    { icon: 'mic', label: 'Озвучених проєктів', value: projects.length, to: '/admin/projects' },
    { icon: 'star', label: 'Озвучених персонажів', value: roles.length, to: '/admin/projects' },
    { icon: 'image', label: 'Постерів (версій)', value: countPosterImages(posters), to: '/admin/posters' },
    { icon: 'youtube', label: 'Відео у шоуреелі', value: videoCount, to: '/admin/showreel' },
  ]

  const todo = [
    {
      label: 'Постери з завантаженим зображенням',
      done: posters.filter((p) => p.images?.length).length,
      total: posters.length,
      to: '/admin/posters',
    },
    {
      label: 'Постери з оригіналом для порівняння',
      done: posters.filter((p) => p.original?.url).length,
      total: posters.length,
      to: '/admin/posters',
    },
    {
      label: 'Обкладинки проєктів',
      done: projects.filter((p) => p.cover?.url).length,
      total: projects.length,
      to: '/admin/projects',
    },
    {
      label: 'Фото озвучених персонажів',
      done: roles.filter((r) => r.image?.url ?? r.image).length,
      total: roles.length,
      to: '/admin/projects',
    },
    {
      label: 'Англійські назви проєктів',
      done: projects.filter((p) => p.title?.en).length,
      total: projects.length,
      to: '/admin/projects',
    },
  ]

  const actions = [
    { to: '/admin/hero', title: 'Головний екран', note: `Портретів: ${heroCount} з ${HERO_MAX}` },
    { to: '/admin/showreel', title: 'Відео', note: videoCount ? `У шоуреелі: ${videoCount}` : 'Ще немає відео' },
    { to: '/admin/projects', title: 'Озвучення', note: 'Додати або змінити проєкт' },
    { to: '/admin/posters', title: 'Постери', note: 'Завантажити нові версії' },
  ]

  return (
    <div className="animate-fade-up">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">Огляд</p>
          <h1 className="mt-2 text-2xl font-semibold md:text-3xl">Привіт, Клаптику!</h1>
          <p className="mt-1 text-sm text-muted">Що вже є на сайті і що варто доповнити.</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-sm border border-ink-700 px-4 py-2 text-sm text-muted transition-colors duration-200 hover:border-ink-500 hover:text-bone"
        >
          Відкрити сайт
          <Icon name="arrowUpRight" />
        </a>
      </header>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link
              to={stat.to}
              className="group flex h-full items-start justify-between gap-4 rounded-lg border border-ink-700 bg-ink-900 p-5 transition-colors duration-200 hover:border-gold-500/40"
            >
              <div>
                <p className="text-3xl font-bold text-bone tabular-nums">{stat.value}</p>
                <p className="mt-1 text-sm text-muted">{stat.label}</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-ink-800 text-gold-400 transition-colors duration-200 group-hover:bg-gold-400/10">
                <Icon name={stat.icon} className="size-5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="rounded-lg border border-ink-700 bg-ink-900 p-5 md:p-6">
          <h2 className="font-semibold">Що доповнити</h2>
          <p className="mt-1 text-sm text-muted">Чим повніше, тим краще виглядає сайт.</p>
          <ul className="mt-5 divide-y divide-ink-700">
            {todo.map((item) => (
              <ProgressRow key={item.label} {...item} />
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-ink-700 bg-ink-900 p-5 md:p-6">
          <h2 className="font-semibold">Швидкі дії</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {actions.map((action) => (
              <li key={action.to}>
                <Link
                  to={action.to}
                  className="group flex items-center justify-between gap-3 rounded-md border border-transparent bg-ink-800/60 px-4 py-3 transition-colors duration-200 hover:border-ink-600 hover:bg-ink-800"
                >
                  <span>
                    <span className="block text-sm font-medium">{action.title}</span>
                    <span className="block text-xs text-muted">{action.note}</span>
                  </span>
                  <Icon
                    name="arrowRight"
                    className="size-4 text-muted transition-[color,translate] duration-200 group-hover:translate-x-0.5 group-hover:text-gold-400"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function ProgressRow({ label, done, total, to }) {
  const complete = total > 0 && done >= total
  const percent = total ? Math.round((done / total) * 100) : 0
  return (
    <li>
      <Link to={to} className="group block py-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm transition-colors duration-200 group-hover:text-bone">{label}</span>
          <span className={cn('flex items-center gap-1.5 text-sm tabular-nums', complete ? 'text-gold-400' : 'text-muted')}>
            {complete && <Icon name="check" />}
            <span className={complete ? undefined : 'text-bone'}>{done}</span> з {total}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700">
          <div
            className="h-full rounded-full bg-gold-400 transition-[width] duration-500 ease-(--ease-soft)"
            style={{ width: `${percent}%` }}
          />
        </div>
      </Link>
    </li>
  )
}
