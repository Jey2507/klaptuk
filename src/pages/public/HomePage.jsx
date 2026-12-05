import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { countPosterImages, usePosters } from '@/features/posters/hooks'
import { AboutSection } from '@/features/profile/components/AboutSection'
import { ClanSection } from '@/features/profile/components/ClanSection'
import { ContactsSection } from '@/features/profile/components/ContactsSection'
import { HeroSection } from '@/features/profile/components/HeroSection'
import { ShowreelSection } from '@/features/profile/components/ShowreelSection'
import { TeamsSection } from '@/features/profile/components/TeamsSection'
import { useProfile, useTeams } from '@/features/profile/hooks'
import { FeaturedCharacters } from '@/features/projects/components/FeaturedCharacters'
import { useProjects } from '@/features/projects/hooks'
import { useTranslation } from 'react-i18next'
import { useSeo } from '@/shared/lib/useSeo'
import { PageLoader } from '@/shared/ui/PageLoader'
import { WorksSection } from './sections/WorksSection'

/** Hashes that are tabs inside a section rather than sections themselves. */
const HASH_TO_SECTION = { voice: 'works', posters: 'works' }

/** Years since the earliest voice project started (2020 → 2026 = 6). */
function voiceYears(projects) {
  const years = projects.map((p) => p.yearFrom).filter(Number.isFinite)
  return years.length ? new Date().getFullYear() - Math.min(...years) : null
}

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
    const behavior = firstScroll.current ? 'auto' : 'smooth'
    firstScroll.current = false
    // The hero sits below the fixed header's spacer, so scrollIntoView would
    // overshoot by the header height. "Top" means the very top of the page.
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior })
      return
    }
    // A team card link (state.team) lands on the voice filters themselves, not the section heading.
    const target =
      (location.state?.team && document.getElementById('voice-filters')) || document.getElementById(HASH_TO_SECTION[id] ?? id)
    target?.scrollIntoView({ behavior })
  }, [ready, location.key, location.hash, location.state?.keepScroll, location.state?.team])

  if (!ready) return <PageLoader />

  // Teams Klaptuk has voiced with (DocULT is a channel, not a dubbing team) and the ones #clan already covers.
  const voiceTeams = teams.filter((team) => projects.some((p) => p.teams?.includes(team.id)))
  const clanIds = profile.clan?.teamIds ?? []

  return (
    <>
      <HeroSection
        profile={profile}
        computed={{
          projects: projects.length,
          posters: countPosterImages(posters),
          characters: projects.reduce((sum, p) => sum + (p.roles?.length ?? 0), 0),
          years: voiceYears(projects),
        }}
        visual={<FeaturedCharacters picks={profile.heroCharacters ?? []} projects={projects} />}
      />
      <AboutSection profile={profile} />
      <ShowreelSection videos={profile.showreel} />
      <ClanSection
        clan={profile.clan}
        teams={teams}
        projects={projects}
        posters={posters}
      />
      <WorksSection projects={projects} posters={posters} teams={voiceTeams} />
      <TeamsSection
        teams={teams}
        projects={projects}
        posters={posters}
        excludeIds={clanIds}
        activities={profile.activities ?? []}
      />
      <ContactsSection contacts={profile.contacts} />
    </>
  )
}
