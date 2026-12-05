import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Scrap } from '@/shared/ui/Scrap'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function AboutSection({ profile }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const name = pick(profile.name)

  return (
    <Section id="about">
      <SectionHeading eyebrow={t('about.eyebrow')} title={t('about.title')} />

      {/* Bio as a taped note: big quote mark, faint logo watermark and a signature line. */}
      <Scrap
        seed="bio"
        tone="dark"
        tape
        edges={['top', 'right', 'bottom', 'left']}
        depth={6}
        step={0.7}
        sideDepth={3}
        sideStep={2}
        className="mt-10"
        innerClassName="relative overflow-hidden px-8 pt-10 pb-10 sm:px-14 sm:pt-12 sm:pb-12"
      >
        {/* Soft gold glow in the corner, so the block does not feel flat. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-gold-400/10 blur-3xl"
        />
        <img
          src="/brand/logo-mark.webp"
          alt=""
          aria-hidden="true"
          width="480"
          height="229"
          loading="lazy"
          className="pointer-events-none absolute -right-10 -bottom-6 hidden w-[26rem] -rotate-6 opacity-[0.06] grayscale select-none md:block"
        />
        {/* Quote mark sits above the text, in flow, so it never overlaps the first words. */}
        <span
          aria-hidden="true"
          className="pointer-events-none relative block h-10 font-display text-7xl leading-none font-bold text-gold-400/60 select-none sm:h-12 sm:text-8xl"
        >
          “
        </span>

        <p className="relative mt-2 max-w-[58ch] text-xl leading-relaxed text-pretty sm:text-2xl sm:leading-relaxed">
          {pick(profile.bio)}
        </p>

        <div className="relative mt-8 flex items-center gap-4">
          <span aria-hidden="true" className="h-px w-10 bg-gold-400" />
          <p className="font-semibold text-gold-400">
            {name}
            {profile.alias && <span className="ml-2 font-medium text-muted">/ {profile.alias}</span>}
          </p>
        </div>
      </Scrap>
    </Section>
  )
}
