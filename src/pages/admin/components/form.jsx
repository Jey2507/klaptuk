import { cn } from '@/shared/lib/cn'

/** Shared form components for the admin (Ukrainian-only UI). Class names live in form-styles.js. */

export function Field({ label, hint, className, children }) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-xs font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted/70">{hint}</span>}
    </label>
  )
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-gold-400" />
      {label}
    </label>
  )
}

/** Section of a form: a small gold heading and its fields. */
export function FormSection({ title, description, children }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-ink-700 bg-ink-900 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xs font-semibold tracking-wider text-gold-400 uppercase">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  )
}
