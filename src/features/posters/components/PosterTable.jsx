import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { countPosterImages } from '../hooks'
import { PosterModal } from './PosterModal'

const TH = 'px-3 py-3 font-semibold'

/**
 * Plain numbered list of posters (the "list" view), for counting: every match at once,
 * versions per row and their total in the footer (the same number the tab shows).
 * The title opens the same modal as a tile.
 */
export function PosterTable({ posters }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const [openId, setOpenId] = useState(null)
  const open = posters.find((p) => p.id === openId)

  return (
    <div className="surface animate-fade-in overflow-x-auto rounded-lg border border-ink-700 bg-ink-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink-700 text-xs tracking-wider text-muted uppercase">
          <tr>
            <th scope="col" className={`${TH} w-12 pl-4 text-right`}>{t('works.list.number')}</th>
            <th scope="col" className={TH}>{t('works.list.title')}</th>
            <th scope="col" className={`${TH} hidden sm:table-cell`}>{t('works.list.format')}</th>
            <th scope="col" className={`${TH} pr-4 text-right`}>{t('works.list.versions')}</th>
          </tr>
        </thead>
        <tbody>
          {posters.map((poster, i) => {
            const type = poster.type ? t(`types.${poster.type}`) : ''
            return (
              <tr key={poster.id} className="border-b border-ink-800 align-top transition-colors duration-200 last:border-0 hover:bg-ink-800/60">
                <td className="py-2.5 pr-3 pl-4 text-right text-muted tabular-nums">{i + 1}</td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenId(poster.id)}
                    aria-haspopup="dialog"
                    className="text-left font-semibold underline decoration-bone/20 underline-offset-4 transition-colors duration-200 hover:text-gold-300 hover:decoration-gold-400"
                  >
                    {pick(poster.title)}
                  </button>
                  {type && <p className="mt-0.5 text-xs text-muted sm:hidden">{type}</p>}
                </td>
                <td className="hidden px-3 py-2.5 text-muted sm:table-cell">{type}</td>
                <td className="py-2.5 pr-4 pl-3 text-right tabular-nums">{poster.count ?? 1}</td>
              </tr>
            )
          })}
        </tbody>
        <tfoot className="border-t border-ink-700">
          <tr>
            <td colSpan={4} className="px-4 py-3 text-right text-sm text-muted tabular-nums">
              {t('works.list.total')}:{' '}
              <span className="font-semibold text-gold-300">{t('works.postersCount', { count: countPosterImages(posters) })}</span>
            </td>
          </tr>
        </tfoot>
      </table>
      {open && <PosterModal poster={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}
