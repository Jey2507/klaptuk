import { cn } from '@/shared/lib/cn'
import { linkIcon, serviceLabel } from '@/shared/lib/link-icon'
import { Icon } from './Icon'

const VARIANTS = {
  solid: 'bg-gold-400 text-ink-950 hover:bg-gold-300',
  outline: 'border border-ink-600 bg-ink-800/60 text-bone hover:border-gold-400 hover:text-gold-300',
}

/** A clearly visible external link with the service icon (Telegram, YouTube, Толока...). */
export function LinkButton({ url, label, variant = 'outline', size = 'md', className }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex items-center gap-2 rounded-md font-semibold transition-colors duration-200',
        size === 'lg' ? 'px-5 py-3 text-base' : 'px-3.5 py-2 text-sm',
        VARIANTS[variant],
        className,
      )}
    >
      <Icon name={linkIcon(url)} className={size === 'lg' ? 'size-5' : 'size-4'} />
      {label || serviceLabel(url)}
    </a>
  )
}
