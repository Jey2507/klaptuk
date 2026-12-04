import { Link } from 'react-router'
import { usePages } from '@/features/pages/hooks'
import { AdminTable } from './components/AdminTable'

const COLUMNS = [
  { key: 'title', label: 'Назва', render: (p) => p.title.uk },
  {
    key: 'slug',
    label: 'Адреса',
    render: (p) => (
      <Link to={`/p/${p.slug}`} className="text-gold-300 hover:underline">
        /p/{p.slug}
      </Link>
    ),
  },
  { key: 'nav', label: 'У меню', render: (p) => (p.showInNav ? 'так' : 'ні') },
  { key: 'blocks', label: 'Блоків', render: (p) => p.blocks?.length ?? 0 },
]

export default function AdminPagesPage() {
  const { data: pages = [] } = usePages()
  return (
    <div>
      <h1 className="mb-3 font-display text-2xl font-semibold">Сторінки</h1>
      <p className="mb-8 max-w-2xl text-sm text-muted">
        Довільні вкладки сайту. Кожна сторінка складається з блоків (текст, цитата, зображення, відео, посилання) і може
        з'являтися в головному меню.
      </p>
      {pages.length ? (
        <AdminTable columns={COLUMNS} rows={pages} />
      ) : (
        <p className="rounded-sm border border-dashed border-ink-600 px-6 py-10 text-center text-sm text-muted">
          Сторінок ще немає.
        </p>
      )}
    </div>
  )
}
