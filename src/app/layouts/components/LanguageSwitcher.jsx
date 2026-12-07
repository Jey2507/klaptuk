import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = i18n.resolvedLanguage
  const index = Math.max(0, LANGUAGES.indexOf(current))

  const switchTo = (lng) => {
    if (lng === current) return
    // Cross-fade the whole page between languages. flushSync makes React commit the new text
    // inside the callback, so the browser snapshots the translated DOM as the "new" state.
    if (!document.startViewTransition || reducedMotion()) {
      i18n.changeLanguage(lng)
      return
    }
    document.startViewTransition(() => flushSync(() => i18n.changeLanguage(lng)))
  }

  return (
    // Same height and corner radius as the "Contacts" button next to it; gold only as the active text color.
    <div
      role="group"
      aria-label={t('lang.switch')}
      className="relative grid grid-cols-2 rounded-md border border-ink-600 p-0.5 text-xs font-semibold tracking-wide"
    >
      {/* Sliding highlight behind the active language (own view-transition-name, so it glides instead of fading). */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-[0.3rem] bg-ink-700 transition-transform duration-300 ease-(--ease-soft)"
        style={{ transform: `translateX(${index * 100}%)`, viewTransitionName: 'lang-pill' }}
      />
      {LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => switchTo(lng)}
          aria-pressed={current === lng}
          // Named too, so the labels are painted above the sliding pill during the page transition.
          style={{ viewTransitionName: `lang-${lng}` }}
          className={cn(
            'relative rounded-[0.3rem] px-2.5 py-1.5 transition-colors duration-300',
            current === lng ? 'text-gold-400' : 'text-muted hover:text-bone',
          )}
        >
          {t(`lang.${lng}`)}
        </button>
      ))}
    </div>
  )
}
