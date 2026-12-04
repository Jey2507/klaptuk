import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = i18n.resolvedLanguage

  return (
    // Same height and corner radius as the "Contacts" button next to it; gold only as the active text color.
    <div role="group" aria-label={t('lang.switch')} className="flex rounded-md border border-ink-600 p-0.5 text-xs font-semibold tracking-wide">
      {LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => i18n.changeLanguage(lng)}
          aria-pressed={current === lng}
          className={cn(
            'rounded-[0.3rem] px-2.5 py-1.5 transition-colors duration-200',
            current === lng ? 'bg-ink-700 text-gold-400' : 'text-muted hover:text-bone',
          )}
        >
          {t(`lang.${lng}`)}
        </button>
      ))}
    </div>
  )
}
