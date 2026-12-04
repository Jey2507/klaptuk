import { Link } from 'react-router'
import { cn } from '@/shared/lib/cn'

const VARIANTS = {
  primary: 'bg-gold-400 text-ink-950 hover:bg-gold-300',
  ghost: 'border border-ink-600 text-bone hover:border-gold-400 hover:text-gold-300',
}

/** Router link styled as a button. Pass `href` instead of `to` for external URLs. */
export function ButtonLink({ to, href, variant = 'primary', className, children }) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-colors',
    VARIANTS[variant],
    className,
  )
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  )
}
