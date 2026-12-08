import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { Reveal } from '@/shared/ui/Reveal'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { ExternalLinks } from './ExternalLinks'
import { TeamLogo } from './TeamLogo'
import { InlineText } from '@/shared/ui/InlineText'

/**
 * Klaptuk's main team, right after the showreel. Data: profile.clan = { title, teamIds }.
 * Left: the first team's description (the team's own quote), its `story` (Klaptuk's part) and the previews note.
 * Right: every listed team (Kaizoku + Tortuga) as a card with its logo, links and a filtered link.
 */
export function ClanSection({ clan, teams = [] }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const clanTeams = useMemo(
    () => (clan?.teamIds ?? []).map((id) => teams.find((team) => team.id === id)).filter(Boolean),
    [clan, teams],
  )

  const [main] = clanTeams
  if (!main) return null

  return (
    <Section id="clan" glow={{ tint: 'blue', side: 'left' }}>
      <SectionHeading eyebrow={t('clan.eyebrow')} title={pick(clan.title)} />

      {/* The text comes in from the left, the team cards rise one after another on the right. */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <Reveal variant="left">
          {main.description && (
            <blockquote className="border-l-2 border-gold-400 pl-5 text-lg leading-relaxed italic text-pretty text-bone/90">
              {pick(main.description)}
            </blockquote>
          )}
          {main.story && <p className="mt-6 max-w-[65ch] leading-relaxed text-pretty text-bone/80"><InlineText text={pick(main.story)} /></p>}
          {/* Previews are described, not shown as a gallery. */}
          <p className="mt-6 flex max-w-[65ch] items-baseline gap-3 border-t border-ink-700 pt-6 text-[0.95rem] leading-relaxed text-bone/80">
            <span className="shrink-0 text-xl font-bold text-gold-400">500+</span>
            {t('posters.previews')}
          </p>
        </Reveal>

        <ul className="flex flex-col gap-5 self-start">
          {clanTeams.map((team, i) => (
            <Reveal as="li" key={team.id} variant="right" delay={120 + i * 120}>
              <ClanTeamRow team={team} />
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  )
}

/** Logo, name, role, links and "see the work" (voice tab filtered by this team). */
function ClanTeamRow({ team }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const name = pick(team.name)

  return (
    // Half of the section: name on top, then buttons with "see the work" on the right, aligned at the bottom.
    <div className="surface flex h-full flex-col gap-5 rounded-lg border border-ink-700 bg-ink-900 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <TeamLogo team={team} name={name} className="size-14 text-xl" />
        <div className="min-w-0">
          <p className="font-bold">{name}</p>
          {team.role && <p className="text-sm text-muted">{pick(team.role)}</p>}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3">
        <ExternalLinks links={team.links ?? []} />
        <Link
          to="/#voice"
          state={{ team: team.id }}
          className="group/link ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400 transition-colors duration-200 hover:text-gold-300"
        >
          {t('teams.showWorks')}
          <Icon name="arrowRight" className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )
}
