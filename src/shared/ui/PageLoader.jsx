import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { hasBootLoader, holdBootLoader } from '@/shared/lib/boot-loader'

/**
 * Full-screen loader: Klaptuk's paper mark gently floating over a gold glint track.
 * Styles (.boot-loader*) live in index.html, shared with the static boot loader;
 * if that one is still on screen, this component keeps it instead of rendering a copy.
 */
export function PageLoader({ label }) {
  const { t } = useTranslation()
  const [holdsBoot] = useState(hasBootLoader)

  useEffect(() => (holdsBoot ? holdBootLoader() : undefined), [holdsBoot])

  if (holdsBoot) return null
  return (
    <div className="boot-loader" role="status" aria-label={label ?? t('common.loading')}>
      <img className="boot-loader__mark" src="/brand/logo-mark.webp" alt="" width="480" height="229" />
      <span className="boot-loader__track" />
    </div>
  )
}
