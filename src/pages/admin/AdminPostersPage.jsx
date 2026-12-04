import { usePosters } from '@/features/posters/hooks'
import { AdminTable } from './components/AdminTable'

const COLUMNS = [
  {
    key: 'title',
    label: 'Назва',
    render: (p) => (
      <>
        <p className="font-medium">{p.title.uk}</p>
        {p.title.en && <p className="text-xs text-muted">{p.title.en}</p>}
      </>
    ),
  },
  { key: 'type', label: 'Формат', render: (p) => p.type },
  { key: 'count', label: 'К-сть', render: (p) => p.count },
  { key: 'images', label: 'Зображення', render: (p) => (p.images.length ? `${p.images.length} шт.` : <span className="text-gold-500/80">немає</span>) },
  {
    key: 'source',
    label: 'Джерело',
    render: (p) =>
      p.sourceUrl ? (
        <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="text-gold-300 hover:underline">
          Telegram
        </a>
      ) : (
        '–'
      ),
  },
]

export default function AdminPostersPage() {
  const { data: posters = [] } = usePosters()
  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-semibold">Постери</h1>
      <AdminTable columns={COLUMNS} rows={posters} />
    </div>
  )
}
