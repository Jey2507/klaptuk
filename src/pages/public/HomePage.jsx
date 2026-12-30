import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { usePosters } from '@/features/posters/hooks'
import { ClanSection } from '@/features/profile/components/ClanSection'
import { ContactsSection } from '@/features/profile/components/ContactsSection'
import { HeroSection } from '@/features/profile/components/HeroSection'
import { ShowreelSection } from '@/features/profile/components/ShowreelSection'
import { TeamsSection } from '@/features/profile/components/TeamsSection'
import { useProfile, useTeams } from '@/features/profile/hooks'
import { FeaturedCharacters } from '@/features/projects/components/FeaturedCharacters'
import { useProjects } from '@/features/projects/hooks'
import { useTranslation } from 'react-i18next'
import { scrollToTarget } from '@/shared/lib/smooth-scroll'
import { useSeo } from '@/shared/lib/useSeo'
import { PageLoader } from '@/shared/ui/PageLoader'
import { HiddenScrap } from './sections/HiddenScrap'
import { WorksSection } from './sections/WorksSection'

/** Hashes that are tabs inside a section rather than sections themselves. */
const HASH_TO_SECTION = { voice: 'works', posters: 'works' }

/** The whole public site is this one page; the header links to its sections. */
export default function HomePage() {
  const { t } = useTranslation()
  useSeo({ title: t('seo.title'), description: t('seo.description') })
  const location = useLocation()
  const { data: profile } = useProfile()
  const { data: projects } = useProjects()
  const { data: posters } = usePosters()
  const { data: teams } = useTeams()
  const ready = Boolean(profile && projects && posters && teams)
  const firstScroll = useRef(true)

  // Scroll to /#section on every navigation (location.key changes even when the
  // same link is clicked twice). The very first jump on page load is instant.
  // In-page tab switches pass `state.keepScroll` and only update the hash.
  useEffect(() => {
    if (!ready || !location.hash || location.state?.keepScroll) return
    const id = location.hash.slice(1)
    const smooth = !firstScroll.current
    firstScroll.current = false
    // The hero sits below the fixed header's spacer, so scrollIntoView would
    // overshoot by the header height. "Top" means the very top of the page.
    if (id === 'top') {
      scrollToTarget(0, { smooth })
      return
    }
    // A team card link (state.team) lands on the voice filters themselves, not the section heading.
    const target =
      (location.state?.team && document.getElementById('voice-filters')) || document.getElementById(HASH_TO_SECTION[id] ?? id)
    scrollToTarget(target, { smooth })
  }, [ready, location.key, location.hash, location.state?.keepScroll, location.state?.team])

  if (!ready) return <PageLoader />

  // Teams Klaptuk has voiced with (DocULT is a channel, not a dubbing team) and the ones #clan already covers.
  const voiceTeams = teams.filter((team) => projects.some((p) => p.teams?.includes(team.id)))
  const clanIds = profile.clan?.teamIds ?? []

  return (
    <>
      <HeroSection
        profile={profile}
        visual={<FeaturedCharacters picks={profile.heroCharacters ?? []} projects={projects} />}
      />
      <ShowreelSection videos={profile.showreel} />
      <ClanSection clan={profile.clan} teams={teams} />
      <WorksSection projects={projects} posters={posters} teams={voiceTeams} />
      <TeamsSection
        teams={teams}
        projects={projects}
        posters={posters}
        excludeIds={clanIds}
        activities={profile.activities ?? []}
      />
      {/* Easter egg: a tearable scrap on the divider above the contacts. */}
      <HiddenScrap />
      <ContactsSection contacts={profile.contacts} />
    </>
  )
}
