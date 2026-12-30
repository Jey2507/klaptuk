import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { AnimatedHeight } from '@/shared/ui/AnimatedHeight'
import { Icon } from '@/shared/ui/Icon'
import { Scrap } from '@/shared/ui/Scrap'

/* UI of the "Де лого?" poster game. Rules and progress live in ../lib/logo-hunt.js. */

/** Mark color = difficulty: green easy, yellow medium, red hard. White = the game itself (the explainer). */
const LEVEL_TONE = { easy: 'green', medium: 'gold', hard: 'red' }

/**
 * Small torn scrap with a black "?" (a check once every logo is found).
 * `level` null gives the white scrap of the explainer.
 */
export function HuntMark({ level = null, done = false, seed, className, glyphClassName, tilt = -6 }) {
  return (
    <Scrap
      tone={LEVEL_TONE[level] ?? 'light'}
      edges={['top', 'right', 'bottom', 'left']}
      depth={2.5}
      step={0.6}
      tilt={tilt}
      seed={seed}
      className={className}
      innerClassName="grid place-items-center"
    >
      {done ? (
        <Icon name="check" className={cn('size-[55%]', glyphClassName)} />
      ) : (
        <span aria-hidden="true" className={cn('leading-none font-black', glyphClassName)}>
          ?
        </span>
      )}
    </Scrap>
  )
}

/** Hand-drawn loop: starts top-right and runs a bit past its start, like a marker circle. */
const LOOP = 'M64 7C35 1 6 18 6 50s24 46 48 45 42-21 40-49C92 22 74 7 47 8'

/**
 * Circles over a poster image, positioned in percent of it, so they follow any size and zoom:
 * found logos get a solid red loop, revealed (not found) ones a dashed one.
 * `margin` percentages resolve against the width, which keeps every circle round on any aspect ratio.
 * `scale` = the zoom of the layer (fullscreen viewer), so miss ripples keep their screen size.
 */
export function LogoMarks({ logos, isFound, reveal = false, misses = [], scale = 1 }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {logos.map((logo, j) => {
        const found = isFound(j)
        if (!found && !reveal) return null
        return (
          <svg
            key={j}
            viewBox="0 0 100 100"
            className="absolute overflow-visible"
            style={{
              left: `${logo.x}%`,
              top: `${logo.y}%`,
              width: `${logo.r * 2.5}%`,
              aspectRatio: '1',
              marginLeft: `${-logo.r * 1.25}%`,
              marginTop: `${-logo.r * 1.25}%`,
            }}
          >
            <path
              d={LOOP}
              pathLength="1"
              fill="none"
              stroke="#ef4444"
              strokeLinecap="round"
              // Screen pixels at any viewer zoom (non-scaling-stroke also undoes the CSS scale of the layer).
              vectorEffect="non-scaling-stroke"
              strokeWidth="3.5"
              strokeDasharray={found ? '1' : '0.04 0.03'}
              className={cn(found && 'animate-draw', !found && 'animate-fade-in opacity-90')}
            />
          </svg>
        )
      })}
      {misses.map((miss) => (
        <span
          key={miss.id}
          className="absolute size-10"
          style={{ left: `${miss.x}%`, top: `${miss.y}%`, transform: `translate(-50%, -50%) scale(${1 / scale})` }}
        >
          <span className="block size-full animate-ripple rounded-full border-2 border-bone/80" />
        </span>
      ))}
    </span>
  )
}

/**
 * The "Де лого?" block of the poster modal: a toggle button, then (inline, not a dialog) the difficulty,
 * progress, Klaptuk's note and a second step that shows the circles. Two steps on purpose:
 * opening the note out of curiosity must not spoil the game.
 */
export function HuntPanel({ hunt, progress, open, onToggle, revealed, onReveal, onPlay }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const note = pick(hunt.note)
  const { total, foundCount, done } = progress

  return (
    <section className="border-t border-ink-700 pt-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          'group inline-flex items-center gap-3 rounded-md border bg-ink-800/60 py-1.5 pr-4 pl-2 text-[0.95rem] font-semibold transition-colors duration-200 hover:border-gold-400 hover:text-gold-300',
          open ? 'border-gold-400/60 text-gold-300' : 'border-ink-600',
        )}
      >
        <HuntMark level={hunt.level} done={done} seed="hunt-button" className="size-8" glyphClassName="text-lg" />
        {t('hunt.button')}
        {total > 0 && (
          <span className="rounded-full bg-ink-950/70 px-2 py-0.5 text-xs font-bold text-gold-400 tabular-nums">
            {foundCount}/{total}
          </span>
        )}
        <Icon
          name="chevronDown"
          className={cn('size-4 transition-transform duration-300 ease-(--ease-soft)', open && 'rotate-180')}
        />
      </button>

      <AnimatedHeight>
        {open && (
          <div className="flex max-w-prose animate-fade-up flex-col gap-3 pt-4 text-[0.95rem] leading-relaxed text-bone/85">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span>
                <span className="text-muted">{t('hunt.levelLabel')}:</span>{' '}
                <span className="font-semibold">{t(`hunt.level.${hunt.level}`)}</span>
              </span>
              {total > 0 && (
                <span>
                  <span className="text-muted">{t('hunt.foundLabel')}:</span>{' '}
                  <span className="font-semibold text-gold-400 tabular-nums">
                    {foundCount}/{total}
                  </span>
                </span>
              )}
            </p>
            {done && <p className="animate-fade-up font-semibold text-gold-300">{t('hunt.allFound')}</p>}
            {!done && total > 0 && <p className="text-sm text-muted">{t('hunt.howTo')}</p>}
            {note && <p className="whitespace-pre-line">{note}</p>}
            {total > 0 && !done && (
              <div className="flex flex-wrap gap-2">
                {onPlay && <HuntPlayButton onClick={onPlay} />}
                <button
                  type="button"
                  onClick={onReveal}
                  aria-pressed={revealed}
                  className="inline-flex items-center gap-2 rounded-md border border-red-400/50 px-3.5 py-2 text-sm font-semibold text-red-300 transition-colors duration-200 hover:border-red-400 hover:bg-red-400/10"
                >
                  <Icon name="eye" className="size-4" />
                  {revealed ? t('hunt.hide') : t('hunt.reveal')}
                </button>
              </div>
            )}
          </div>
        )}
      </AnimatedHeight>
    </section>
  )
}

/** Gold "Шукати" button: opens a poster in the fullscreen viewer, where the game is played. */
export function HuntPlayButton({ onClick, label, className }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-md bg-gold-400 px-4 py-2 text-sm font-semibold text-ink-950 transition-colors duration-200 hover:bg-gold-300',
        className,
      )}
    >
      <Icon name="search" className="size-4" />
      {label ?? t('hunt.play')}
    </button>
  )
}
