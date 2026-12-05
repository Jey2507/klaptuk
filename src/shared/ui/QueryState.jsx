import { useTranslation } from 'react-i18next'
import { Loader } from './Loader'

/** Shows loading / error text for a TanStack query, or renders children when data is ready. */
export function QueryState({ query, children }) {
  const { t } = useTranslation()
  if (query.isPending) return <Loader />
  if (query.isError) return <p className="py-10 text-red-300">{t('common.error')}</p>
  return children(query.data)
}
