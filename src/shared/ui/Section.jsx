import { cn } from '@/shared/lib/cn'
import { Container } from './Container'
import { SectionGlow } from './SectionGlow'

/**
 * A block of the one-page site. `id` is the anchor used by the header nav,
 * scroll-mt keeps the title visible under the sticky header.
 * `compact` halves the vertical padding (short blocks like contacts).
 * `glow` ({ tint, side, grid }) adds a soft hero-like backdrop, use it sparingly.
 * The divider on top is a thin line that fades out towards both edges.
 */
export function Section({ id, compact = false, glow, className, children }) {
  return (
    <section
      id={id}
      className={cn(
        'relative isolate scroll-mt-20',
        'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,var(--color-ink-600)_25%,var(--color-ink-600)_75%,transparent)]',
        compact ? 'py-12 sm:py-14' : 'py-20 sm:py-24',
        className,
      )}
    >
      {glow && <SectionGlow {...glow} />}
      <Container>{children}</Container>
    </section>
  )
}
