import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { countPosterImages, usePosters } from '@/features/posters/hooks'
import { AboutSection } from '@/features/profile/components/AboutSection'
import { ContactsSection } from '@/features/profile/components/ContactsSection'
import { HeroSection } from '@/features/profile/components/HeroSection'
import { ShowreelSection } from '@/features/profile/components/ShowreelSection'
import { TeamsSection } from '@/features/profile/components/TeamsSection'
import { useProfile, useTeams } from '@/features/profile/hooks'
import { FeaturedCharacters } from '@/features/projects/components/FeaturedCharacters'
import { useProjects } from '@/features/projects/hooks'
import { WorksSection } from './sections/WorksSection'

/** Hashes that are tabs inside a section rather than sections themselves. */
const HASH_TO_SECTION = { voice: 'works', posters: 'works' }

/** The whole public site is this one page; the header links to its sections. */
export default function HomePage() {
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

  if (!ready) return null

  return (
    <>
      <HeroSection
        profile={profile}
        computed={{
          projects: projects.length,
          posters: countPosterImages(posters),
          characters: projects.reduce((sum, p) => sum + (p.roles?.length ?? 0), 0),
        }}
        visual={<FeaturedCharacters picks={profile.heroCharacters ?? []} projects={projects} />}
      />
      <AboutSection profile={profile} teams={teams} />
      <ShowreelSection videos={profile.showreel} />
      <WorksSection projects={projects} posters={posters} teams={teams} />
      <TeamsSection teams={teams} projects={projects} posters={posters} />
      <ContactsSection contacts={profile.contacts} />
    </>
  )
}
