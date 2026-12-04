import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { LinkButton } from '@/shared/ui/LinkButton'

const label = 'text-xs font-semibold tracking-wider text-gold-400 uppercase'

/*
 * Poster width is derived from the viewport so the whole modal fits without scrolling:
 * height: (92dvh minus header, labels, footer and paddings) * 2/3 for the 2:3 aspect ratio;
 * width: viewport minus dialog margin, paddings and the 2rem gaps, split between `n` posters in a row.
 */
const desktopPosterWidth = (n) =>
  `min(26rem, calc((92dvh - 17rem) * 2 / 3), calc((100vw - 5.5rem - ${(n - 1) * 2}rem) / ${n}))`
/* On mobile the alternatives sit under the flip card as a thumbnail row (~9rem tall), so the card shrinks. */
const mobilePosterWidth = (hasAlternatives) =>
  `min(20rem, calc((92dvh - ${hasAlternatives ? 28 : 19}rem) * 2 / 3), 100%)`

/** Same plain frame for both posters, so the comparison is 1:1 (no torn scrap in the modal). */
const frame = 'aspect-[2/3] w-full overflow-hidden rounded-md border border-ink-700 bg-ink-950'

/** Klaptuk's poster: the uploaded image, or a typographic placeholder until it exists. */
function KlaptukPoster({ poster, title, className }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const image = poster.images?.[0]

  return (
    <div className={cn(frame, !image && 'flex flex-col justify-between bg-ink-800 p-6 sm:p-8', className)}>
      {image ? (
        <img src={image.url} alt={pick(image.alt) || title} className="size-full object-cover" />
      ) : (
        <>
          <span className={label}>{t(`types.${poster.type}`)}</span>
          <span className="text-2xl leading-snug font-bold hyphens-auto">{title}</span>
          <span aria-hidden="true" className="h-px w-10 bg-gold-400/60" />
        </>
      )}
    </div>
  )
}

/** The original (non-localized) poster, for comparison. */
function OriginalPoster({ poster, title, className }) {
  const { t } = useTranslation()
  return (
    <div className={cn(frame, className)}>
      {poster.original ? (
        <img src={poster.original.url} alt={`${title} (${t('posters.original')})`} className="size-full object-cover" />
      ) : (
        <div className="grid size-full place-items-center p-6 text-center text-sm text-muted">{t('posters.noOriginal')}</div>
      )}
    </div>
  )
}

/** Mobile: one card, Klaptuk's poster on the front, the original on the back. Tap to flip. */
function FlipCard({ poster, title, width }) {
  const { t } = useTranslation()
  const [flipped, setFlipped] = useState(false)
  const canFlip = Boolean(poster.original)

  return (
    <div className="flex flex-col items-center gap-3">
      <span className={label}>{flipped ? t('posters.original') : t('posters.klaptuk')}</span>
      <button
        type="button"
        disabled={!canFlip}
        onClick={() => setFlipped((v) => !v)}
        aria-label={t('posters.flip')}
        aria-pressed={flipped}
        style={{ width }}
        className="perspective-[1200px] disabled:cursor-default"
      >
        <div
          className={cn(
            'relative grid transition-transform duration-700 ease-(--ease-soft) transform-3d',
            flipped && 'rotate-y-180',
          )}
        >
          <div className="col-start-1 row-start-1 backface-hidden">
            <KlaptukPoster poster={poster} title={title} />
          </div>
          <div className="col-start-1 row-start-1 rotate-y-180 backface-hidden">
            <OriginalPoster poster={poster} title={title} />
          </div>
        </div>
      </button>
      {canFlip && (
        <button
          type="button"
          onClick={() => setFlipped((v) => !v)}
          className="inline-flex items-center gap-2 rounded-md border border-ink-600 bg-ink-800/60 px-3.5 py-2 text-sm font-semibold transition-colors duration-200 hover:border-gold-400 hover:text-gold-300"
        >
          <Icon name="flip" className="size-4" />
          {flipped ? t('posters.showKlaptuk') : t('posters.showOriginal')}
        </button>
      )}
    </div>
  )
}

/** Extra version of Klaptuk's poster (images after the first). */
function AlternativeImage({ image, title, index }) {
  const { pick } = useLocalized()
  return <img src={image.url} alt={pick(image.alt) || `${title} (${index + 2})`} className="size-full object-cover" />
}

/** Enlarged poster: original vs Klaptuk's version, plus details. Closes on Esc, backdrop click or X. */
export function PosterModal({ poster, onClose }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const ref = useRef(null)
  const title = pick(poster.title)
  const alternatives = (poster.images ?? []).slice(1)
  const desktopWidth = desktopPosterWidth(2 + alternatives.length)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prevOverflow
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[92dvh] w-[calc(100vw-1.5rem)] animate-fade-up sm:w-fit sm:max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-lg border border-ink-700 bg-ink-900 p-0 text-bone backdrop:animate-fade-in backdrop:bg-ink-950/85 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-5 p-5 sm:gap-6 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className={label}>{t(`types.${poster.type}`)}</span>
            <h3 className="text-xl leading-snug font-bold sm:text-2xl">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.close')}
            className="-mt-1 -mr-2 grid size-10 shrink-0 place-items-center rounded-md text-muted transition-colors duration-200 hover:bg-ink-800 hover:text-gold-300"
          >
            <Icon name="close" className="size-6" />
          </button>
        </header>

        <div className="flex flex-col items-center gap-5 sm:hidden">
          <FlipCard poster={poster} title={title} width={mobilePosterWidth(alternatives.length > 0)} />
          {alternatives.length > 0 && (
            <div className="flex w-full flex-col gap-2">
              <span className={label}>{t('posters.alternative')}</span>
              <ul className="grid grid-cols-4 gap-2">
                {alternatives.map((image, i) => (
                  <li key={image.url} className={frame}>
                    <AlternativeImage image={image} title={title} index={i} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="hidden justify-center gap-8 sm:flex">
          <figure className="flex flex-col gap-3" style={{ width: desktopWidth }}>
            <figcaption className={label}>{t('posters.original')}</figcaption>
            <OriginalPoster poster={poster} title={title} />
          </figure>
          <figure className="flex flex-col gap-3" style={{ width: desktopWidth }}>
            <figcaption className={label}>{t('posters.klaptuk')}</figcaption>
            <KlaptukPoster poster={poster} title={title} />
          </figure>
          {alternatives.map((image, i) => (
            <figure key={image.url} className="flex flex-col gap-3" style={{ width: desktopWidth }}>
              <figcaption className={label}>{t('posters.alternative')}</figcaption>
              <div className={frame}>
                <AlternativeImage image={image} title={title} index={i} />
              </div>
            </figure>
          ))}
        </div>

        {(poster.count > 1 || poster.assist || poster.commission || poster.sourceUrl) && (
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-700 pt-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.95rem] text-bone/80">
              {poster.count > 1 && <li>{t('posters.versions', { count: poster.count })}</li>}
              {poster.assist && <li>{t('posters.assist')}</li>}
              {poster.commission && <li>{t('posters.commission')}</li>}
            </ul>
            {poster.sourceUrl && <LinkButton url={poster.sourceUrl} label={t('posters.source')} />}
          </footer>
        )}
      </div>
    </dialog>
  )
}
