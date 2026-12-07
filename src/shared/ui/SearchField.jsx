import { cn } from '@/shared/lib/cn'
import { Icon } from './Icon'

/** Search input with a magnifier icon, used by the voice and poster filters. `label` doubles as the placeholder. */
export function SearchField({ value, onChange, label, className }) {
  return (
    <label className={cn('relative block w-full', className)}>
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        className="w-full rounded-md border border-ink-600 bg-ink-900 py-2.5 pr-4 pl-10 placeholder:text-muted focus:border-gold-400 focus:outline-none"
      />
    </label>
  )
}
