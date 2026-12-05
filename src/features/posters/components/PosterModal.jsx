import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { ImageViewer } from '@/shared/ui/ImageViewer'
import { LinkButton } from '@/shared/ui/LinkButton'
import { Img } from '@/shared/ui/Img'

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

/**
 * Same plain frame for both posters, so the comparison is 1:1 (no torn scrap in the modal).
 * Images keep their own aspect ratio (never cropped); only text placeholders get the 2:3 box.
 */
const frame = 'w-full overflow-hidden rounded-md border border-ink-700 bg-ink-950'
const placeholder = 'aspect-[2/3]'

/** An image in the modal. With `onOpen` it is a button that opens the fullscreen viewer. */
function PosterImage({ image, onOpen }) {
  const { t } = useTranslation()
  const img = <Img src={image.src} alt={image.alt} className="block h-auto w-full" loadingClassName="aspect-[2/3]" />
  if (!onOpen) return img
  return (
    <button
      type="button"
      onClick={() => onOpen(image)}
      aria-label={`${t('posters.fullscreen')}: ${image.alt}`}
      className="group/zoom relative block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-400"
    >
      {img}
      <span
        aria-hidden="true"
        className="absolute top-2 right-2 grid size-9 place-items-center rounded-md bg-ink-950/75 text-bone opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100"
      >
        <Icon name="expand" className="size-5" />
      </span>
    </button>
  )
}

/** Klaptuk's poster: the uploaded image, or a typographic placeholder until it exists. */
function KlaptukPoster({ poster, title, image, onOpen }) {
  const { t } = useTranslation()
  return (
    <div className={cn(frame, !image && `${placeholder} flex flex-col justify-between bg-ink-800 p-6 sm:p-8`)}>
      {image ? (
        <PosterImage image={image} onOpen={onOpen} />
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
function OriginalPoster({ image, onOpen }) {
  const { t } = useTranslation()
  return (
    <div className={cn(frame, !image && placeholder)}>
      {image ? (
        <PosterImage image={image} onOpen={onOpen} />
      ) : (
        <div className="grid size-full place-items-center p-6 text-center text-sm text-muted">{t('posters.noOriginal')}</div>
      )}
    </div>
  )
}

const pill =
  'inline-flex items-center gap-2 rounded-md border border-ink-600 bg-ink-800/60 px-3.5 py-2 text-sm font-semibold transition-colors duration-200 hover:border-gold-400 hover:text-gold-300'

/** Mobile: one card, Klaptuk's poster on the front, the original on the back. Tap to flip. */
function FlipCard({ poster, title, klaptuk, original, width, onOpen }) {
  const { t } = useTranslation()
  const [flipped, setFlipped] = useState(false)
  const canFlip = Boolean(original)
  const visible = flipped ? original : klaptuk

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
          <div className="col-start-1 row-start-1 self-center backface-hidden">
            <KlaptukPoster poster={poster} title={title} image={klaptuk} />
          </div>
          <div className="col-start-1 row-start-1 self-center rotate-y-180 backface-hidden">
            <OriginalPoster image={original} />
          </div>
        </div>
      </button>
      {(canFlip || visible) && (
        <div className="flex flex-wrap justify-center gap-2">
          {canFlip && (
            <button type="button" onClick={() => setFlipped((v) => !v)} className={pill}>
              <Icon name="flip" className="size-4" />
              {flipped ? t('posters.showKlaptuk') : t('posters.showOriginal')}
            </button>
          )}
          {visible && (
            <button type="button" onClick={() => onOpen(visible)} className={pill}>
              <Icon name="expand" className="size-4" />
              {t('posters.fullscreen')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Enlarged poster: original vs Klaptuk's version, plus details. Closes on Esc, backdrop click or X. */
export function PosterModal({ poster, onClose }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const ref = useRef(null)
  const [viewing, setViewing] = useState(null)
  const title = pick(poster.title)

  const [first, ...rest] = poster.images ?? []
  const klaptuk = first ? { src: first.url, alt: pick(first.alt) || title } : null
  const original = poster.original ? { src: poster.original.url, alt: `${title} (${t('posters.original')})` } : null
  const alternatives = rest.map((image, i) => ({ src: image.url, alt: pick(image.alt) || `${title} (${i + 2})` }))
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
          <FlipCard
            poster={poster}
            title={title}
            klaptuk={klaptuk}
            original={original}
            width={mobilePosterWidth(alternatives.length > 0)}
            onOpen={setViewing}
          />
          {alternatives.length > 0 && (
            <div className="flex w-full flex-col gap-2">
              <span className={label}>{t('posters.alternative')}</span>
              <ul className="grid grid-cols-4 items-start gap-2">
                {alternatives.map((image) => (
                  <li key={image.src} className={frame}>
                    <PosterImage image={image} onOpen={setViewing} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="hidden justify-center gap-8 sm:flex">
          <figure className="flex flex-col gap-3" style={{ width: desktopWidth }}>
            <figcaption className={label}>{t('posters.original')}</figcaption>
            <OriginalPoster image={original} onOpen={setViewing} />
          </figure>
          <figure className="flex flex-col gap-3" style={{ width: desktopWidth }}>
            <figcaption className={label}>{t('posters.klaptuk')}</figcaption>
            <KlaptukPoster poster={poster} title={title} image={klaptuk} onOpen={setViewing} />
          </figure>
          {alternatives.map((image) => (
            <figure key={image.src} className="flex flex-col gap-3" style={{ width: desktopWidth }}>
              <figcaption className={label}>{t('posters.alternative')}</figcaption>
              <div className={frame}>
                <PosterImage image={image} onOpen={setViewing} />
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

      {viewing && <ImageViewer src={viewing.src} alt={viewing.alt} onClose={() => setViewing(null)} />}
    </dialog>
  )
}
