import { useTranslation } from 'react-i18next'
import { scrollToTarget } from '@/shared/lib/smooth-scroll'
import { Container } from '@/shared/ui/Container'
import { Icon } from '@/shared/ui/Icon'

const WIKI_URL = 'https://uk.wikipedia.org/wiki/Користувач:Klaptuk'

/** Copyright with the legal note in small print under it, and a back-to-top button (the page is long). */
export function Footer() {
  const { t } = useTranslation()
  const toTop = () => scrollToTarget(0)

  return (
    <footer className="border-t border-ink-700">
      <Container className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-sm text-bone/80">© {new Date().getFullYear()} Клаптик · Shøsetsuma</p>
          <p className="text-xs leading-relaxed text-muted">
            {t('footer.rights')} {t('footer.wiki')} (
            <a href={WIKI_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-bone">
              CC BY-SA 4.0
            </a>
            ).
          </p>
        </div>
        <button
          type="button"
          onClick={toTop}
          className="group inline-flex shrink-0 items-center gap-2 self-start rounded-md border border-ink-600 px-3.5 py-2 text-sm text-muted transition-colors duration-200 hover:border-gold-400 hover:text-gold-300 sm:self-auto"
        >
          <Icon name="arrowUp" className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
          {t('footer.top')}
        </button>
      </Container>
    </footer>
  )
}
