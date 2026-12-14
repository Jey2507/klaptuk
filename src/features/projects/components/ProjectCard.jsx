import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { Img } from '@/shared/ui/Img'
import { ConfirmLink } from '@/shared/ui/ConfirmLink'
import { Reveal } from '@/shared/ui/Reveal'
import { CharacterThumb } from './CharacterThumb'
import { cardImage } from '../lib/project-utils'

/**
 * One voiced project as a card: the image (a cover set by hand, else Klaptuk's poster version, else the imported cover)
 * fills the card, with meta and title over its darkened bottom; the title links to the
 * project's channel after a confirmation dialog. The characters
 * Klaptuk voiced (names live only there) are a loose 2x2 pile of scraps in the bottom-right
 * corner, opposite the text, sticking out of the card's right edge by 12px, with a
 * "voiced characters" caption under the card.
 */

// Each scrap sits a little off the grid (px), so the pile looks hand-placed, not aligned.
const SCRAP_OFFSETS = [
  [0, -6],
  [4, 4],
  [-5, 2],
  [2, -3],
]
export function ProjectCard({ project, teamsById, poster, index = 0 }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()

  const title = pick(project.title)
  // Format on one line, teams on their own: together they wrapped mid-name in narrow cards.
  const meta = [project.type && t(`types.${project.type}`)].filter(Boolean)
  const teams = project.teams.map((id) => pick(teamsById[id]?.name) || id).join(' × ')
  const image = cardImage(project, poster)
  const hasRoles = project.roles.length > 0
  // Every project has one link (Telegram, YouTube or Толока): the title itself leads there.
  const link = project.links[0]

  return (
    // No overflow clipping on the card itself: the scraps stick out past its right edge.
    // Capped at max-w-sm in the single column: a wider card makes the poster needlessly tall.
    <Reveal as="li" delay={(index % 3) * 80} className="w-full max-w-sm md:max-w-none">
      <div className="relative">
        <div className="surface relative aspect-[20/21] overflow-hidden rounded-2xl border border-ink-700 bg-ink-800">
          {image ? (
            <Img
              src={image}
              alt={title}
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: `50% ${project.posterY ?? 50}%` }}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center pb-24 text-muted">
              <Icon name="mic" className="size-8" />
            </div>
          )}

          {/* Darkens the bottom-right corner so the character scraps and names stand out. */}
          {hasRoles && (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgb(13_16_22/0.85),rgb(13_16_22/0.35)_45%,transparent_70%)]" />
          )}

          {/* A tall, dense shade so the text reads even on white posters. */}
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 bg-linear-to-t from-ink-950 from-45% via-ink-950/90 via-65% to-transparent pt-16 pb-5 pl-5 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]',
              hasRoles ? 'pr-36' : 'pr-5',
            )}
          >
            <p className="text-xs text-bone/70">{meta.join(' · ')}</p>
            {teams && <p className="text-xs text-bone/70">{teams}</p>}
            <h4 className="mt-1.5 leading-snug font-semibold">
              {link ? (
                <ConfirmLink
                  url={link.url}
                  className="underline decoration-bone/30 underline-offset-4 transition-colors duration-200 hover:text-gold-300 hover:decoration-gold-400"
                >
                  {title}
                </ConfirmLink>
              ) : (
                title
              )}
            </h4>
            {project.notes && <p className="mt-1.5 line-clamp-2 text-xs text-bone/75">{pick(project.notes)}</p>}
          </div>
        </div>

        {hasRoles && (
          // wrap-reverse + justify-end: the first two fill the bottom row from the right, the rest stack above.
          <ul
            aria-label={t('voice.characters')}
            className="absolute -right-3 bottom-5 flex w-[9.25rem] flex-wrap-reverse justify-end gap-1"
          >
            {project.roles.map((role, i) => (
              <li key={role.name.uk} style={{ translate: SCRAP_OFFSETS[i % SCRAP_OFFSETS.length].map((v) => `${v}px`).join(' ') }}>
                <CharacterThumb
                  role={role}
                  index={i}
                  seed={`${project.id}-${role.name.uk}`}
                  captionClassName="mt-0.5 rounded bg-ink-950/85 px-1.5 py-0.5"
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Caption hanging from the card's bottom border under the pile: a white line exactly as wide
          as the text sits on the border (-mt-px), flush with the right edge.
          The list above has its own aria-label. */}
      {hasRoles && (
        <div aria-hidden="true" className="flex justify-end">
          <p className="relative -mt-px border-t border-bone pt-0.5 text-[0.65rem] font-semibold tracking-[0.2em] text-muted uppercase">
            {t('voice.characters')}
          </p>
        </div>
      )}
    </Reveal>
  )
}
