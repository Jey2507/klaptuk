import { cn } from '@/shared/lib/cn'

const chip = (active) =>
  cn(
    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200',
    active ? 'border-gold-400 bg-gold-400 font-semibold text-ink-950' : 'border-ink-600 text-muted hover:border-gold-500/60 hover:text-bone',
  )

/**
 * One-of-many filter chips with counts ("Усі 61 · Аніме 39 · ..."), shared by the voice and poster tabs.
 * `options`: [{ key, label, count }]; the option with key '' means "all".
 */
export function FilterChips({ options, value, onChange }) {
  return options.map((option) => {
    const active = option.key === value
    return (
      <button key={option.key} type="button" aria-pressed={active} className={chip(active)} onClick={() => onChange(option.key)}>
        {option.label}
        <span className={cn('text-xs tabular-nums', active ? 'text-ink-950/70' : 'text-muted/60')}>{option.count}</span>
      </button>
    )
  })
}
