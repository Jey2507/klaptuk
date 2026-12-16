import { useId, useMemo } from 'react'
import { cn } from '@/shared/lib/cn'
import { tornClipPath } from '@/shared/lib/torn-edge'

const TONES = {
  dark: 'bg-ink-800 text-bone',
  light: 'bg-paper text-paper-ink',
  gold: 'bg-gold-400 text-ink-950',
  stone: 'bg-ink-600 text-bone',
  // Difficulty marks of the "Де лого?" poster game only.
  green: 'bg-emerald-400 text-ink-950',
  red: 'bg-red-400 text-ink-950',
}

/**
 * A block of torn paper: the signature element of the site's style.
 * Use it for accents (hero, stats, quotes, tags), not for every card,
 * so the effect stays special.
 *
 * @param {object} props
 * @param {'dark'|'light'|'gold'|'stone'} [props.tone]
 * @param {('top'|'right'|'bottom'|'left')[]} [props.edges] torn sides
 * @param {number} [props.depth] tear depth in px
 * @param {number} [props.step] tooth width multiplier, below 1 = more ragged
 * @param {number} [props.sideDepth] tear depth of the left/right edges (defaults to depth)
 * @param {number} [props.sideStep] tooth width of the left/right edges (defaults to step)
 * @param {number} [props.tilt] rotation in degrees
 * @param {boolean} [props.tape] draw a piece of tape on top
 * @param {boolean} [props.shadow] drop shadow under the paper (default true)
 * @param {string} [props.seed] fixes the edge shape; defaults to a stable per-instance id
 */
export function Scrap({
  as: Tag = 'div',
  tone = 'dark',
  edges = ['top', 'bottom'],
  depth = 7,
  step = 1,
  sideDepth,
  sideStep,
  tilt = 0,
  tape = false,
  shadow = true,
  seed,
  className,
  innerClassName,
  children,
  ...rest
}) {
  const autoId = useId()
  const edgeKey = edges.join(',')
  const clipPath = useMemo(
    () => tornClipPath(seed ?? autoId, { edges: edgeKey.split(','), depth, step, sideDepth: sideDepth ?? depth, sideStep: sideStep ?? step }),
    [seed, autoId, edgeKey, depth, step, sideDepth, sideStep],
  )

  return (
    <Tag className={cn('relative', shadow && 'scrap-shadow', className)} style={tilt ? { rotate: `${tilt}deg` } : undefined} {...rest}>
      <div className={cn('paper-grain h-full', TONES[tone], innerClassName)} style={{ clipPath }}>
        {children}
      </div>
      {tape && (
        <span
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-gold-200/35 backdrop-blur-[1px]"
        />
      )}
    </Tag>
  )
}
