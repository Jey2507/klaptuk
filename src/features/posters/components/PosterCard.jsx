import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Scrap } from '@/shared/ui/Scrap'
import { PosterModal } from './PosterModal'
import { Img } from '@/shared/ui/Img'
import { ConfirmLink } from '@/shared/ui/ConfirmLink'
import { isHunt, useHuntProgress } from '../lib/logo-hunt'
import { HuntMark } from './LogoHunt'

/**
 * Poster on a torn scrap. Until images are uploaded through the admin,
 * the scrap shows a typographic placeholder: title first, a big faint initial
 * so neighbouring tiles look different, and the format in small print.
 * Click opens an enlarged view with details (assist, commission, versions).
 * Every tile is the same 2:3 box (Klaptuk's call: an even grid), the image fills it from the center.
 * Only the tile is cropped: the modal and the fullscreen viewer show the whole original.
 * The caption links to the poster's Telegram post (`sourceUrl`) after a confirmation, like the voice cards.
 */
export function PosterCard({ poster }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const [open, setOpen] = useState(false)
  const image = poster.images?.[0]
  const title = pick(poster.title)
  const initial = title?.trim().charAt(0) ?? ''
  const hunt = isHunt(poster) ? poster.logoHunt : null
  const { done } = useHuntProgress(poster)

  return (
    // A two-row subgrid of the poster list: the image row aligns to the bottom, the caption row to the top.
    <figure data-saveable className="group row-span-2 grid grid-rows-subgrid gap-y-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={hunt ? `${title}. ${t('hunt.tileLabel', { level: t(`hunt.level.${hunt.level}`) })}` : title}
        className="relative block self-end cursor-zoom-in rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400"
      >
        {/* The lift is on a wrapper, so the game mark (outside the clipped poster) rises with the tile. */}
        <div className="relative transition-transform duration-300 ease-(--ease-soft) group-hover:-translate-y-1.5">
        <Scrap
          seed={`poster-${poster.id}`}
          edges={['top', 'right', 'bottom', 'left']}
          depth={5}
          className="aspect-[2/3]"
          innerClassName={cn('relative overflow-hidden', !image && 'flex flex-col justify-between p-4 sm:p-5')}
        >
          {image ? (
            <Img src={image.url} alt={pick(image.alt) || title} loading="lazy" className="block size-full object-cover object-center" />
          ) : (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -bottom-8 text-[10rem] leading-none font-extrabold text-bone/[0.05] transition-colors duration-300 select-none group-hover:text-gold-400/10"
              >
                {initial}
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-gold-400/60" />
              <span className="relative text-lg leading-snug font-bold hyphens-auto sm:text-xl">{title}</span>
              <span className="relative text-[0.7rem] font-semibold tracking-wider text-muted uppercase">
                {t(`types.${poster.type}`)}
              </span>
            </>
          )}
          {poster.count > 1 && (
            <span
              title={t('posters.versions', { count: poster.count })}
              className="absolute top-3 right-3 rounded-full bg-ink-950/80 px-2 py-0.5 text-xs font-bold text-gold-400 backdrop-blur-sm"
            >
              ×{poster.count}
            </span>
          )}
        </Scrap>
        {hunt && (
          // Positioned by a wrapper: Scrap's own `relative` would win over an `absolute` passed to it.
          <span className="absolute -top-2 -left-2">
            <HuntMark level={hunt.level} done={done} seed={`hunt-${poster.id}`} className="size-9 sm:size-10" glyphClassName="text-xl sm:text-2xl" />
          </span>
        )}
        </div>
      </button>

      {image ? (
        <figcaption className="text-sm leading-snug font-semibold">
          {poster.sourceUrl ? (
            <ConfirmLink
              url={poster.sourceUrl}
              className="underline decoration-bone/30 underline-offset-4 transition-colors duration-200 hover:text-gold-300 hover:decoration-gold-400"
            >
              {title}
            </ConfirmLink>
          ) : (
            title
          )}
        </figcaption>
      ) : (
        <span aria-hidden="true" />
      )}

      {open && <PosterModal poster={poster} onClose={() => setOpen(false)} />}
    </figure>
  )
}
