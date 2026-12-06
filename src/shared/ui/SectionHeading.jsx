import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/ui/Reveal'

/** Section title with a small gold eyebrow line above it. Rises in when scrolled into view. */
export function SectionHeading({ eyebrow, title, description, as: Tag = 'h2', className, children }) {
  return (
    <Reveal className={cn('flex flex-wrap items-end justify-between gap-6', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-3 flex items-center gap-3 text-sm font-semibold tracking-wide text-gold-400">
            <span aria-hidden="true" className="h-px w-8 bg-gold-400" />
            {eyebrow}
          </p>
        )}
        <Tag className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">{title}</Tag>
        {description && <p className="mt-3 text-pretty text-muted">{description}</p>}
      </div>
      {children}
    </Reveal>
  )
}
