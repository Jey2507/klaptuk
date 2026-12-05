import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { BrandMark } from '@/shared/ui/BrandMark'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Container } from '@/shared/ui/Container'
import { Icon } from '@/shared/ui/Icon'
import { HeroBackdrop } from './HeroBackdrop'

/**
 * Top of the page: name, tagline, a visual on the right (passed in) and key numbers.
 * Stats with `value: null` in profile.json are filled from `computed`.
 */
export function HeroSection({ profile, computed, visual }) {
  const { t, i18n } = useTranslation()
  const { pick } = useLocalized()

  // Computed numbers get a properly declined label (61 постер, 44 проєкти) when the locale has one.
  const statLabel = (stat, value) =>
    typeof value === 'number' && i18n.exists(`hero.stats.${stat.key}_one`)
      ? t(`hero.stats.${stat.key}`, { count: value })
      : pick(stat.label)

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
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-pretty text-bone/90">{pick(profile.tagline)}</p>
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

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ink-700 bg-ink-700 sm:grid-cols-4">
          {profile.stats.map((stat) => {
            const value = stat.value ?? computed[stat.key]
            return (
            <div key={stat.key} className="flex flex-col-reverse gap-1 bg-ink-950 px-5 py-6 sm:px-6">
              <dt className="text-sm text-muted">{statLabel(stat, value)}</dt>
              <dd className="text-3xl font-bold tracking-tight text-gold-400 tabular-nums">
                {value ?? '–'}
              </dd>
            </div>
            )
          })}
        </dl>
      </Container>
    </section>
  )
}
