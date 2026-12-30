import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { ImageViewer } from '@/shared/ui/ImageViewer'
import { Img } from '@/shared/ui/Img'
import { usePosters } from '../hooks'
import { hitLogo, huntLogos, isHunt, nextHunt, useHuntProgress, useHuntStore } from '../lib/logo-hunt'
import { HuntMark, HuntPanel, LogoMarks } from './LogoHunt'

const label = 'text-xs font-semibold tracking-wider text-gold-400 uppercase'

/*
 * Poster width is derived from the viewport so the whole modal fits without scrolling:
 * height: (92dvh minus header, labels, footer and paddings) * 2/3 for the 2:3 aspect ratio;
 * width: viewport minus dialog margin, paddings and the 2rem gaps, split between `n` posters in a row.
 */
const desktopPosterWidth = (n) =>
  `min(26rem, calc((92dvh - 17rem) * 2 / 3), calc((100vw - 5.5rem - ${(n - 1) * 2}rem) / ${n}))`
/*
 * Mobile carousel slide width. The content box is 100vw minus the dialog margin (1.5rem) and padding (2.5rem).
 * With alternatives, 5rem is left free so the neighbours peek from both edges, and the dots row (~2rem) is reserved.
 */
const mobilePosterWidth = (hasAlternatives) =>
  hasAlternatives
    ? 'min(18rem, calc((92dvh - 21rem) * 2 / 3), calc(100vw - 9rem))'
    : 'min(20rem, calc((92dvh - 19rem) * 2 / 3), calc(100vw - 4rem))'

/**
 * Same plain frame for both posters, so the comparison is 1:1 (no torn scrap in the modal).
 * Images keep their own aspect ratio (never cropped); only text placeholders get the 2:3 box.
 */
const frame = 'w-full overflow-hidden rounded-md border border-ink-700 bg-ink-950'
const placeholder = 'aspect-[2/3]'

/**
 * "Де лого?" state of the open poster, for the images deep in the layout (both layouts, the carousel):
 * `logosOf(index)` = hidden logos of Klaptuk's version `index`, `progress` from useHuntProgress, `revealed` = step two.
 */
const HuntContext = createContext(null)

/** Found (and, after "show", all) logos over a version of Klaptuk's poster. */
function PosterMarks({ index }) {
  const hunt = useContext(HuntContext)
  const logos = hunt && index != null ? hunt.logosOf(index) : []
  if (!logos.length) return null
  return <LogoMarks logos={logos} isFound={(j) => hunt.progress.isFound(index, j)} reveal={hunt.revealed} />
}

/** An image in the modal. With `onOpen` it is a button that opens the fullscreen viewer. */
function PosterImage({ image, onOpen }) {
  const { t } = useTranslation()
  const img = (
    <span className="relative block">
      <Img src={image.src} alt={image.alt} className="block h-auto w-full" loadingClassName="aspect-[2/3]" />
      <PosterMarks index={image.index} />
    </span>
  )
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

/** Square icon-only control under the mobile carousel (flip, fullscreen); the label is in aria-label and title. */
const iconButton =
  'grid size-11 place-items-center rounded-md border border-ink-600 bg-ink-800/60 transition-colors duration-200 hover:border-gold-400 hover:text-gold-300'

const SLIDE_GAP = '0.75rem'
const SWIPE_MIN = 40

/**
 * Mobile: Klaptuk's versions as a carousel. The active one sits in the center, its neighbours peek from the
 * edges; tap a neighbour or swipe to bring it to the center. The active card flips to show the original.
 */
function VersionCarousel({ poster, title, versions, original, width, onOpen }) {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const touch = useRef(null)
  const canFlip = Boolean(original)
  const current = versions[active] ?? null
  const visible = flipped ? original : current
  const many = versions.length > 1

  const go = (i) => {
    if (i < 0 || i >= versions.length || i === active) return
    setFlipped(false)
    setActive(i)
  }

  const caption = flipped ? t('posters.original') : active === 0 ? t('posters.klaptuk') : t('posters.alternative')

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <span className={label}>{caption}</span>
      <div
        /* overflow-clip, not hidden: a hidden box can still be scrolled by focus, which fights the transform. */
        className="w-full overflow-clip"
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={(e) => {
          const start = touch.current
          touch.current = null
          if (!start || !many) return
          const dx = e.changedTouches[0].clientX - start.x
          const dy = e.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1))
        }}
      >
        <ul
          className="flex items-center transition-transform duration-500 ease-(--ease-soft)"
          style={{
            gap: SLIDE_GAP,
            paddingInline: `calc(50% - ${width} / 2)`,
            transform: `translateX(calc(-${active} * (${width} + ${SLIDE_GAP})))`,
          }}
        >
          {versions.map((image, i) => {
            const isActive = i === active
            const front =
              i === 0 ? (
                <KlaptukPoster poster={poster} title={title} image={image} />
              ) : (
                <div className={frame}>
                  <PosterImage image={image} />
                </div>
              )
            return (
              <li
                key={image?.src ?? 'placeholder'}
                style={{ width }}
                className={cn(
                  'shrink-0 transition-[opacity,scale] duration-500 ease-(--ease-soft)',
                  !isActive && 'scale-90 opacity-45',
                )}
              >
                {/* One stable tree for active and inactive slides, so images never remount (and reload) on switch. */}
                <button
                  type="button"
                  disabled={isActive && !canFlip}
                  onClick={() => (isActive ? setFlipped((v) => !v) : go(i))}
                  aria-label={isActive ? t('posters.flip') : t('posters.version', { n: i + 1 })}
                  aria-pressed={isActive ? flipped : undefined}
                  className="block w-full perspective-[1200px] disabled:cursor-default"
                >
                  <div
                    className={cn(
                      'relative grid transition-transform duration-700 ease-(--ease-soft) transform-3d',
                      isActive && flipped && 'rotate-y-180',
                    )}
                  >
                    <div className="col-start-1 row-start-1 self-center backface-hidden">{front}</div>
                    {canFlip && (
                      <div className="col-start-1 row-start-1 self-center rotate-y-180 backface-hidden">
                        <OriginalPoster image={original} />
                      </div>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {many && (
        <div className="flex items-center gap-1">
          {versions.map((image, i) => (
            <button
              key={image?.src ?? 'placeholder'}
              type="button"
              onClick={() => go(i)}
              aria-label={t('posters.version', { n: i + 1 })}
              aria-current={i === active}
              className="grid size-6 place-items-center"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-(--ease-soft)',
                  i === active ? 'w-5 bg-gold-400' : 'w-1.5 bg-ink-600',
                )}
              />
            </button>
          ))}
        </div>
      )}
      {(canFlip || visible) && (
        <div className="flex justify-center gap-2">
          {canFlip && (
            <button
              type="button"
              onClick={() => setFlipped((v) => !v)}
              aria-label={flipped ? t('posters.showKlaptuk') : t('posters.showOriginal')}
              title={flipped ? t('posters.showKlaptuk') : t('posters.showOriginal')}
              className={iconButton}
            >
              <Icon name="flip" className={cn('size-5 transition-transform duration-500 ease-(--ease-soft)', flipped && 'rotate-180')} />
            </button>
          )}
          {visible && (
            <button
              type="button"
              onClick={() => onOpen(visible)}
              aria-label={t('posters.fullscreen')}
              title={t('posters.fullscreen')}
              className={iconButton}
            >
              <Icon name="expand" className="size-5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Enlarged poster: original vs Klaptuk's version, plus details. Closes on Esc, backdrop click or X.
 * The poster lives in state: "Шукати ще" in the "Де лого?" viewer switches it to the next poster with logos to find.
 * `huntIndex` opens that version straight in the fullscreen viewer, ready to play (the "Шукати" button of the explainer).
 */
export function PosterModal({ poster: initialPoster, huntIndex = null, onClose }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const ref = useRef(null)
  const [poster, setPoster] = useState(initialPoster)
  const title = pick(poster.title)
  const { data: posters = [] } = usePosters()
  const huntStore = useHuntStore()

  const hunt = isHunt(poster) ? poster.logoHunt : null
  const logos = huntLogos(poster)
  const progress = useHuntProgress(poster)
  const [huntOpen, setHuntOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [misses, setMisses] = useState([])
  const huntContext = hunt ? { logosOf: (i) => logos[i] ?? [], progress, revealed } : null

  // `index` = version number in poster.images (the original has none: no logos there).
  const versionOf = (p, i) => {
    const image = p.images[i]
    const name = pick(p.title)
    return { src: image.url, alt: pick(image.alt) || (i === 0 ? name : `${name} (${i + 1})`), index: i }
  }
  const klaptuk = poster.images?.length ? versionOf(poster, 0) : null
  const original = poster.original ? { src: poster.original.url, alt: `${title} (${t('posters.original')})` } : null
  const alternatives = (poster.images ?? []).slice(1).map((_, i) => versionOf(poster, i + 1))
  const [viewing, setViewing] = useState(() =>
    huntIndex != null && poster.images?.[huntIndex] ? versionOf(poster, huntIndex) : null,
  )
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

  const viewingLogos = hunt && viewing?.index != null ? (logos[viewing.index] ?? []) : []
  const playing = viewingLogos.length > 0

  /** A tap in the fullscreen viewer: circle the logo under it, or ripple a miss. */
  const tap = (point, rect) => {
    const j = hitLogo(viewingLogos, point, rect)
    if (j < 0) {
      const id = performance.now()
      setMisses((list) => [...list, { id, ...point }])
      setTimeout(() => setMisses((list) => list.filter((m) => m.id !== id)), 650)
      return
    }
    // The last logo of the poster opens Klaptuk's note right away.
    if (progress.find(viewing.index, j) && progress.foundCount + 1 >= progress.total) setHuntOpen(true)
  }

  const viewerFound = playing ? progress.foundIn(viewing.index) : 0
  const viewerDone = playing && viewerFound >= viewingLogos.length
  const next = viewerDone ? nextHunt(posters, poster, huntStore) : null
  const note = hunt ? pick(hunt.note) : null

  /** "Шукати" in the panel: the first version of this poster with logos left, in the viewer. */
  const own = hunt && !progress.done ? nextHunt([], poster, huntStore) : null
  const huntHere = own ? () => setViewing(versionOf(poster, own.index)) : null

  /** "Шукати ще": the next version with logos to find, of this poster or the next one, straight in the viewer. */
  const huntNext = () => {
    if (!next) return
    if (next.poster.id !== poster.id) {
      setPoster(next.poster)
      setHuntOpen(false)
      setRevealed(false)
    }
    setMisses([])
    setViewing(versionOf(next.poster, next.index))
  }

  return (
    <dialog
      ref={ref}
      data-saveable
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[92dvh] w-[calc(100vw-1.5rem)] animate-fade-up sm:w-fit sm:max-w-[calc(100vw-1.5rem)] soft-scrollbar overflow-y-auto overscroll-contain [scrollbar-gutter:stable] rounded-lg border border-ink-700 bg-ink-900 p-0 text-bone backdrop:animate-fade-in backdrop:bg-ink-950/85 backdrop:backdrop-blur-sm"
    >
      <HuntContext.Provider value={huntContext}>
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
          <VersionCarousel
            key={poster.id}
            poster={poster}
            title={title}
            versions={[klaptuk, ...alternatives]}
            original={original}
            width={mobilePosterWidth(alternatives.length > 0)}
            onOpen={setViewing}
          />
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

        {hunt && (
          <HuntPanel
            hunt={hunt}
            progress={progress}
            open={huntOpen}
            onToggle={() => setHuntOpen((v) => !v)}
            revealed={revealed}
            onReveal={() => setRevealed((v) => !v)}
            onPlay={huntHere}
          />
        )}

        {(poster.count > 1 || poster.assist || poster.commission) && (
          <footer className="border-t border-ink-700 pt-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.95rem] text-bone/80">
              {poster.count > 1 && <li>{t('posters.versions', { count: poster.count })}</li>}
              {poster.assist && <li>{t('posters.assist')}</li>}
              {poster.commission && <li>{t('posters.commission')}</li>}
            </ul>
          </footer>
        )}
      </div>

      {viewing && (
        <ImageViewer
          key={viewing.src}
          saveable
          src={viewing.src}
          alt={viewing.alt}
          onClose={() => setViewing(null)}
          {...(playing && {
            onTap: tap,
            overlay: (scale) => (
              <LogoMarks
                logos={viewingLogos}
                isFound={(j) => progress.isFound(viewing.index, j)}
                reveal={revealed}
                misses={misses}
                scale={scale}
              />
            ),
            toolbar: (
              <div className="inline-flex items-center gap-2.5 rounded-lg border border-ink-700 bg-ink-900/85 py-1.5 pr-3.5 pl-2 text-sm font-semibold backdrop-blur-sm">
                <HuntMark level={hunt.level} done={viewerDone} seed="hunt-viewer" className="size-8" glyphClassName="text-lg" />
                <span className="hidden sm:inline">{t('hunt.button')}</span>
                {/* Keyed by the count, so every find pops. */}
                <span key={viewerFound} className="inline-block animate-pop text-gold-400 tabular-nums">
                  {viewerFound}/{viewingLogos.length}
                </span>
              </div>
            ),
            footer: viewerDone ? (
              <div className="soft-scrollbar flex max-h-[45dvh] w-[min(36rem,calc(100vw-2rem))] animate-fade-up flex-col items-center gap-3 overflow-y-auto overscroll-contain rounded-lg border border-gold-400/40 bg-ink-900/90 px-5 py-4 text-center text-sm backdrop-blur-sm">
                <span className="font-semibold text-gold-300">{t('hunt.allFoundHere')}</span>
                {note && <p className="text-[0.95rem] leading-relaxed whitespace-pre-line text-bone/85">{note}</p>}
                {next ? (
                  <button
                    type="button"
                    onClick={huntNext}
                    className="inline-flex items-center gap-2 rounded-md bg-gold-400 px-4 py-2 font-semibold text-ink-950 transition-colors duration-200 hover:bg-gold-300"
                  >
                    <Icon name="search" className="size-4" />
                    {t('hunt.searchMore')}
                  </button>
                ) : (
                  <span className="animate-pop font-bold text-gold-400">{t('hunt.allDone')}</span>
                )}
              </div>
            ) : (
              <p className="rounded-full bg-ink-950/80 px-3 py-1.5 text-center text-xs text-bone/80 backdrop-blur-sm">
                {t('hunt.viewerHint')}
              </p>
            ),
          })}
        />
      )}
      </HuntContext.Provider>
    </dialog>
  )
}
