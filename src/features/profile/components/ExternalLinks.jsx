import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { LinkButton } from '@/shared/ui/LinkButton'

/** A row of external links rendered as visible buttons. */
export function ExternalLinks({ links, className }) {
  const { pick } = useLocalized()
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {links.map((link) => (
        <li key={link.url}>
          <LinkButton url={link.url} label={pick(link.label)} />
        </li>
      ))}
    </ul>
  )
}
