import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { PostersPanel } from '@/features/posters/components/PostersPanel'
import { HuntExplainer, HuntExplainerToggle } from '@/features/posters/components/HuntExplainer'
import { isHunt } from '@/features/posters/lib/logo-hunt'
import { countPosterImages } from '@/features/posters/hooks'
import { VoicePanel } from '@/features/projects/components/VoicePanel'
import { cn } from '@/shared/lib/cn'
import { scrollToTarget } from '@/shared/lib/smooth-scroll'
import { useHashTab } from '@/shared/lib/useHashTab'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { Icon } from '@/shared/ui/Icon'
import { Reveal } from '@/shared/ui/Reveal'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'

/** Tab ids double as URL hashes, so /#voice and /#posters open the right tab. */
const WORK_TABS = ['voice', 'posters']

const scrollToWorks = () => scrollToTarget(document.getElementById('works'))

/**
 * Voice work and posters share one section: two big switches (left/right)
 * instead of one very long page.
 */
export function WorksSection({ projects, posters, teams }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const tab = useHashTab(WORK_TABS)
  const location = useLocation()
  // "See the work" on a team card passes state.team: remount the panel so it starts with that filter.
  const panelKey = location.state?.team ? `${tab}-${location.key}` : tab
  // The "?" on the posters tab explains the "Де лого?" game; shown once at least one poster has it.
  const hasHunt = posters.some(isHunt)
  const [explainer, setExplainer] = useState(false)
  // Leaving the posters tab closes the explainer (reset during render, no effect needed).
  const [explainerTab, setExplainerTab] = useState(tab)
  if (explainerTab !== tab) {
    setExplainerTab(tab)
    setExplainer(false)
  }

  const tabs = [
    { id: 'voice', icon: 'mic', title: t('works.voice'), caption: t('works.voiceCount', { count: projects.length }) },
    { id: 'posters', icon: 'image', title: t('works.posters'), caption: t('works.postersCount', { count: countPosterImages(posters) }) },
  ]

  const switchTab = (id) => navigate({ hash: id }, { replace: true, state: { keepScroll: true }, preventScrollReset: true })
  // At the bottom of a long list the tabs are far away: offer the other tab right there.
  const other = tabs.find((item) => item.id !== tab)
  const openOther = () => {
    switchTab(other.id)
    scrollToWorks()
  }

  return (
    <Section id="works">
      <SectionHeading eyebrow={t('works.eyebrow')} title={t('works.title')} description={t('works.description')} />

      <div role="tablist" className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-5">
        {tabs.map((item, i) => {
          const active = tab === item.id
          return (
            // The two switches come in from their own sides.
            <Reveal key={item.id} variant={i === 0 ? 'left' : 'right'} className="relative grid">
            <button
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="works-panel"
              // Header links scroll to #works; the tabs themselves only switch, so the page stays put.
              onClick={() => !active && switchTab(item.id)}
              className={cn(
                'group flex items-center gap-4 rounded-xl border p-5 text-left transition-all duration-300 ease-(--ease-soft) focus-visible:outline-offset-4 sm:p-6',
                item.id === 'posters' && 'sm:flex-row-reverse sm:text-right',
                active
                  ? 'border-gold-400/40 bg-ink-800 shadow-lg shadow-black/30'
                  : 'border-ink-700 bg-ink-900 hover:border-ink-600 hover:bg-ink-800/60',
              )}
            >
              <span
                className={cn(
                  'grid size-12 shrink-0 place-items-center rounded-lg transition-colors duration-300',
                  active ? 'bg-gold-400 text-ink-950' : 'bg-ink-800 text-muted group-hover:text-bone',
                )}
              >
                <Icon name={item.icon} className="size-6" />
              </span>
              <span className="flex-1">
                <span className="block text-xl font-bold text-bone">
                  {item.title}
                </span>
                <span className="block text-sm text-muted">{item.caption}</span>
              </span>
            </button>
            {item.id === 'posters' && hasHunt && (
              <HuntExplainerToggle
                open={explainer}
                // Clickable only on the open posters tab; on the voice tab a click falls through to the tab itself.
                disabled={!active}
                onToggle={() => setExplainer((v) => !v)}
                // In the empty part of the card: right on phones, left on wider screens (the card is mirrored there).
                className="absolute top-1/2 right-5 -translate-y-1/2 sm:right-auto sm:left-7"
              />
            )}
            </Reveal>
          )
        })}
      </div>

      {hasHunt && (
        <AnimatedHeight>
          {explainer && <HuntExplainer posters={posters} onClose={() => setExplainer(false)} />}
        </AnimatedHeight>
      )}

      <AnimatedHeight className="mt-10">
        <div id="works-panel" role="tabpanel" key={panelKey} className="animate-fade-up">
          {tab === 'voice' ? (
            <VoicePanel projects={projects} posters={posters} teams={teams} onCollapse={scrollToWorks} />
          ) : (
            <PostersPanel posters={posters} onCollapse={scrollToWorks} />
          )}
        </div>
      </AnimatedHeight>

      <div className="mt-12 flex justify-center pb-2">
        <button
          type="button"
          onClick={openOther}
          className="group surface flex w-full max-w-sm items-center gap-4 rounded-xl border border-ink-700 bg-ink-900 p-4 text-left transition-colors duration-300 ease-(--ease-soft) hover:border-gold-400/40 hover:bg-ink-800"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink-800 text-muted transition-colors duration-300 group-hover:text-gold-300">
            <Icon name={other.icon} className="size-5" />
          </span>
          <span className="flex-1">
            <span key={other.id} className="block animate-fade-up font-semibold text-bone">{t(`works.next.${other.id}`)}</span>
            <span className="block text-sm text-muted">{other.caption}</span>
          </span>
          <Icon name="arrowUp" className="size-5 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-gold-300" />
        </button>
      </div>
    </Section>
  )
}
