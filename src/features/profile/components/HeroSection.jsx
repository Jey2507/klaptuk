import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { BrandMark } from '@/shared/ui/BrandMark'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Container } from '@/shared/ui/Container'
import { Icon } from '@/shared/ui/Icon'
import { HeroBackdrop } from './HeroBackdrop'

/**
 * Top of the page: role, name, Klaptuk's short bio in his own words and a visual on the right (passed in).
 * The bio lives here on purpose: the whole site speaks in the first person, so there is no separate "about" section.
 */
export function HeroSection({ profile, visual }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()

  return (
    <section id="top" className="relative isolate pt-12 pb-16 sm:pt-20 sm:pb-24">
      <HeroBackdrop />
      <Container>
        <div className="grid items-center gap-12 md:grid-cols-[1fr_minmax(0,26rem)]">
          <div>
            <p className="animate-fade-up text-sm font-semibold tracking-wide text-gold-400">{t('hero.role')}</p>
            {/* The name is Klaptuk's handwritten logo on a torn scrap; the text stays for screen readers and SEO. */}
            <h1 className="mt-5 -ml-4">
              <BrandMark size="xl" alt={pick(profile.name)} />
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-bone/90 sm:text-xl sm:leading-relaxed">
              {pick(profile.bio)}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {/* Leads to the showreel for now; a voice sample player in the hero can replace it later. */}
              <ButtonLink to="/#showreel">
                <Icon name="mic" />
                {t('hero.ctaListen')}
              </ButtonLink>
              <ButtonLink to="/#contacts" variant="ghost">
                {t('hero.ctaContact')}
              </ButtonLink>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">{visual}</div>
        </div>
      </Container>
    </section>
  )
}
