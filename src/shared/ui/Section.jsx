import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

/**
 * A block of the one-page site. `id` is the anchor used by the header nav,
 * scroll-mt keeps the title visible under the sticky header.
 * `compact` halves the vertical padding (short blocks like contacts).
 */
export function Section({ id, compact = false, className, children }) {
  return (
    <section
      id={id}
      className={cn('scroll-mt-20 border-t border-ink-700/60', compact ? 'py-12 sm:py-14' : 'py-20 sm:py-24', className)}
    >
      <Container>{children}</Container>
    </section>
  )
}
