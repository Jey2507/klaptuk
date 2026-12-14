import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useRouteError } from 'react-router'
import { Scrap } from '@/shared/ui/Scrap'

/**
 * Router errorElement: a calm "reload please" screen instead of a stack trace.
 * Rendered without the layout (the layout itself may be what failed), so it stays self-contained.
 */
export default function ErrorPage() {
  const { t } = useTranslation()
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="grid min-h-dvh place-items-center px-6 py-16">
      <div className="grid animate-fade-up place-items-center">
        <Scrap seed="error" tone="light" edges={['top', 'right', 'bottom', 'left']} innerClassName="max-w-sm px-10 py-9 text-center">
          <h1 className="text-xl font-bold">{t('error.title')}</h1>
        </Scrap>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-10 rounded-md bg-gold-400 px-6 py-2.5 text-sm font-semibold text-ink-950 transition-colors duration-200 hover:bg-gold-300"
        >
          {t('error.reload')}
        </button>
      </div>
    </main>
  )
}
