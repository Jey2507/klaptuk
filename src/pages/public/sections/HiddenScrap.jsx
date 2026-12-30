import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { Container } from '@/shared/ui/Container'
import { Icon } from '@/shared/ui/Icon'
import { Scrap } from '@/shared/ui/Scrap'

/** How many times this visitor tore the scrap off (the note changes from the second time). */
const KEY = 'klaptuk:scrap-found'
/** Pointer travel (px) at which the paper gives way. */
const TEAR_AT = 90
/** The piece follows the pointer at this fraction of its travel: it feels stuck on. */
const PULL = 0.4

/*
 * The scrap is 64x40 px, split by a jagged tear line around x = 22: the stub stays on the
 * divider, the piece comes off. Both halves share the same SEAM points, so they meet exactly.
 */
const SEAM = [[22, 0], [24, 5], [20, 10], [23, 15], [19, 20], [24, 25], [21, 30], [23, 35], [20, 40]]
const px = ([x, y]) => `${x}px ${y}px`
const STUB_CLIP = `polygon(0px 4px, 7px 1px, 14px 3px, ${SEAM.map(px).join(', ')}, 13px 39px, 6px 40px, 1px 36px, 2px 20px)`
const PIECE_CLIP = `polygon(${[
  ...SEAM.slice(0, 1),
  [33, 2], [45, 0], [56, 3], [64, 1], [62, 13], [64, 27], [61, 39], [49, 37], [37, 40], [28, 38],
  ...SEAM.slice(1).reverse(),
]
  .map(px)
  .join(', ')})`
/** The piece hinges on the tear line, like paper held on one side. */
const HINGE = '21px 20px'

/** Paper bits that fly from the tear line: [along the pull, across it, spin]. */
const FLECKS = [
  [0.9, -0.5, 140],
  [1.2, 0.2, -90],
  [0.6, 0.7, 220],
  [1, -0.9, -160],
  [0.5, 0.1, 300],
]

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function bumpCount() {
  try {
    const next = (Number(localStorage.getItem(KEY)) || 0) + 1
    localStorage.setItem(KEY, String(next))
    return next
  } catch {
    return 1
  }
}

/**
 * Easter egg: a small grey scrap stuck on the divider above #contacts. It looks like decoration;
 * hovering it shows a grabbing hand, dragging peels the piece off its stub until it tears
 * (flying piece, paper flecks) and a note appears. A plain click only tugs it as a hint.
 * Keyboard users press Enter on it. "Приклеїти назад" puts a fresh piece back.
 */
export function HiddenScrap() {
  const { t } = useTranslation()
  const [phase, setPhase] = useState('idle') // idle | drag | torn
  const [note, setNote] = useState(null) // null | 'first' | 'again'
  const [flight, setFlight] = useState(null) // pull direction, for the flecks
  const [round, setRound] = useState(0) // remounts a fresh piece after "stick it back"
  const [tugs, setTugs] = useState(0)
  const drag = useRef(null)
  const pieceRef = useRef(null)
  const timer = useRef()

  useEffect(() => () => clearTimeout(timer.current), [])

  // The piece is moved through its style directly: no re-render on every pointer move.
  function pose(transform, transition = 'none') {
    const el = pieceRef.current
    if (!el) return
    el.style.transition = transition
    el.style.transform = transform
  }

  function tear(dx, dy) {
    drag.current = null
    const d = Math.hypot(dx, dy) || 1
    const ux = dx / d
    const uy = dy / d
    pose(
      `translate(${ux * 170}px, ${uy * 170 + 90}px) rotate(${ux >= 0 ? 200 : -200}deg)`,
      'transform 0.8s cubic-bezier(0.2, 0.7, 0.3, 1), opacity 0.8s ease-in',
    )
    if (pieceRef.current) pieceRef.current.style.opacity = '0'
    setFlight({ ux, uy })
    setPhase('torn')
    navigator.vibrate?.(15)
    const count = bumpCount()
    timer.current = setTimeout(() => setNote(count > 1 ? 'again' : 'first'), 350)
  }

  function onPointerDown(e) {
    if (phase !== 'idle' || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, moved: false }
    setPhase('drag')
  }

  function onPointerMove(e) {
    const start = drag.current
    if (!start) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    const dist = Math.hypot(dx, dy)
    if (dist > 4) start.moved = true
    if (dist >= TEAR_AT) return tear(dx, dy)
    const rot = clamp(dx * 0.18 + dy * 0.25, -30, 30)
    pose(`translate(${dx * PULL}px, ${dy * PULL}px) rotate(${rot}deg)`)
  }

  function onPointerUp() {
    const start = drag.current
    if (!start) return
    drag.current = null
    setPhase('idle')
    // Let go too early: the paper springs back onto its stub.
    pose('none', 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)')
    if (!start.moved) setTugs((n) => n + 1)
  }

  function stickBack() {
    clearTimeout(timer.current)
    setNote(null)
    setFlight(null)
    setPhase('idle')
    setRound((n) => n + 1)
  }

  return (
    <div className="relative z-10 h-0">
      <Container className="relative">
        <div className="absolute -top-7 right-8 sm:right-16 lg:right-24">
          <button
            type="button"
            aria-label={t('easter.label')}
            disabled={phase === 'torn'}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            // Keyboard (Enter / Space) gives detail 0; mouse and touch go through the pointer handlers.
            onClick={(e) => e.detail === 0 && phase === 'idle' && tear(1, 0.3)}
            className={cn(
              'group relative block size-[4.5rem] -rotate-6 touch-none select-none',
              phase === 'drag' ? 'cursor-grabbing' : phase === 'idle' && 'cursor-grab',
            )}
          >
            <span
              className={cn(
                'absolute top-4 left-1 h-10 w-16 transition-opacity duration-300',
                phase === 'idle' && !note ? 'opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100' : 'opacity-100',
              )}
            >
              {/* The stub: what stays on the divider after the tear. */}
              <span className="absolute inset-0 drop-shadow-[0_3px_4px_rgb(0_0_0/0.5)]">
                <span className="paper-grain absolute inset-0 bg-ink-600" style={{ clipPath: STUB_CLIP }} />
              </span>

              {/* The piece: dragged, sprung back or flying off. */}
              <span
                key={round}
                ref={pieceRef}
                className={cn('absolute inset-0 drop-shadow-[0_3px_4px_rgb(0_0_0/0.5)]', round > 0 && 'animate-fade-in')}
                style={{ transformOrigin: HINGE }}
              >
                <span
                  key={tugs}
                  className={cn(
                    'absolute inset-0 transition-[rotate,translate] duration-300 ease-(--ease-soft)',
                    phase === 'idle' && 'group-hover:-translate-y-0.5 group-hover:rotate-[-7deg]',
                    tugs > 0 && 'animate-tug',
                  )}
                  style={{ transformOrigin: HINGE }}
                >
                  <span className="paper-grain absolute inset-0 bg-ink-600" style={{ clipPath: PIECE_CLIP }} />
                </span>
              </span>

              {flight &&
                FLECKS.map(([along, across, spin], i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={cn('animate-fleck absolute top-1/2 left-[21px] rounded-[1px]', i % 2 ? 'size-1 bg-bone/70' : 'size-1.5 bg-ink-500')}
                    style={{
                      '--fx': `${(flight.ux * along - flight.uy * across) * 45}px`,
                      '--fy': `${(flight.uy * along + flight.ux * across) * 45 + 18}px`,
                      '--fr': `${spin}deg`,
                      animationDelay: `${i * 25}ms`,
                    }}
                  />
                ))}
            </span>

            {/* Hint on hover: a gold hand miming the pull. */}
            {phase === 'idle' && !note && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -bottom-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Icon name="hand" className="animate-hand-pull size-5 text-gold-400" />
              </span>
            )}
          </button>

          <div aria-live="polite" className="absolute top-full right-0 mt-3">
            {note && (
              <div className="animate-note-in origin-top-right">
                <Scrap tone="light" tilt={2} tape edges={['top', 'bottom', 'right']} innerClassName="w-72 max-w-[80vw] px-6 pt-6 pb-5 text-left">
                  <p className="text-[0.7rem] font-semibold tracking-wider text-paper-ink/60 uppercase">{t('easter.eyebrow')}</p>
                  <p className="mt-1 text-lg font-bold">{t('easter.title')}</p>
                  <p className="mt-2 text-sm leading-relaxed text-paper-ink/80">{t(note === 'again' ? 'easter.again' : 'easter.first')}</p>
                  <button
                    type="button"
                    onClick={stickBack}
                    className="mt-4 rounded-md border border-paper-ink/20 px-3 py-1.5 text-sm font-semibold transition-colors duration-200 hover:border-paper-ink/50 hover:bg-paper-ink/5"
                  >
                    {t('easter.reset')}
                  </button>
                </Scrap>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
