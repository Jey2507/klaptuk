import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Scrap } from '@/shared/ui/Scrap'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { ActivityCard } from './ActivityCard'

export function AboutSection({ profile, teams = [] }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()

  // Quick facts next to the bio, readable without reading the paragraph.
  const facts = [
    { key: 'city', value: pick(profile.city) },
    { key: 'teams', value: teams.map((team) => pick(team.name)).join(', ') },
  ].filter((fact) => fact.value)

  return (
    <Section id="about">
      <SectionHeading eyebrow={t('about.eyebrow')} title={t('about.title')} />

      {/* Bio on a single dark torn scrap: an accent, but not the brightest spot on the page. */}
      <Scrap
        seed="bio"
        tone="dark"
        edges={['top', 'right', 'bottom', 'left']}
        depth={6}
        step={0.7}
        sideDepth={3}
        sideStep={2}
        className="mt-8"
        innerClassName="grid gap-8 px-7 py-8 sm:px-11 sm:py-10 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-12"
      >
        <p className="max-w-[65ch] text-lg leading-relaxed text-pretty">{pick(profile.bio)}</p>
        {facts.length > 0 && (
          <dl className="flex flex-col gap-5 border-t border-ink-600 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            {facts.map((fact) => (
              <div key={fact.key}>
                <dt className="text-xs font-semibold tracking-wide text-gold-400 uppercase">{t(`about.facts.${fact.key}`)}</dt>
                <dd className="mt-1 font-medium leading-snug">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Scrap>

      <h3 className="mt-14 text-xl font-bold">{t('about.activitiesTitle')}</h3>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {profile.activities.map((activity) => (
          <li key={activity.id}>
            <ActivityCard activity={activity} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
