import { useTranslation } from 'react-i18next'

/** Shows loading / error text for a TanStack query, or renders children when data is ready. */
export function QueryState({ query, children }) {
  const { t } = useTranslation()
  if (query.isPending) return <p className="py-10 text-muted">{t('common.loading')}</p>
  if (query.isError) return <p className="py-10 text-red-300">{t('common.error')}</p>
  return children(query.data)
}
