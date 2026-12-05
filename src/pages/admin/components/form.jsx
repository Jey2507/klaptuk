import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { PROJECT_TYPES } from '@/shared/lib/project-types'
import { inputClass, primaryButton, secondaryButton } from './form-styles'

/** Shared form components for the admin (Ukrainian-only UI). Class names live in form-styles.js. */

export function Field({ label, hint, className, children }) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-2', className)}>
      <span className="text-sm font-medium text-bone/80">{label}</span>
      {children}
      {hint && <span className="text-xs leading-relaxed text-muted">{hint}</span>}
    </label>
  )
}

/** Label + content that is not a single input (chips, several controls). */
export function FieldGroup({ label, hint, className, children }) {
  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0 flex-col gap-2', className)}>
      <span className="text-sm font-medium text-bone/80">{label}</span>
      {children}
      {hint && <span className="text-xs leading-relaxed text-muted">{hint}</span>}
    </div>
  )
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[0.95rem] select-none">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-gold-400" />
      {label}
    </label>
  )
}

/** Search box for admin lists: icon on the left, clear button on the right. */
export function SearchInput({ value, onChange, placeholder, className }) {
  return (
    <div className={cn('relative w-full', className)}>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted/70" />
      <input
        type="text"
        role="searchbox"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
        placeholder={placeholder}
        className={cn(inputClass, 'pr-10 pl-9')}
      />
      {value && (
        <button
          type="button"
          aria-label="Очистити"
          title="Очистити"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 animate-fade-in place-items-center rounded-sm text-muted transition-colors hover:bg-ink-800 hover:text-bone"
        >
          <Icon name="close" className="size-4" />
        </button>
      )}
    </div>
  )
}

/** Segmented control: one of a few options, each with an optional count. */
export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-10 shrink-0 rounded-md border border-ink-700 bg-ink-950 p-1">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex items-center gap-2 rounded-sm px-3 text-sm font-medium whitespace-nowrap transition-colors duration-200',
              active ? 'bg-ink-800 text-bone' : 'text-muted hover:text-bone',
            )}
          >
            {o.label}
            {o.count != null && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[0.7rem] font-bold tabular-nums transition-colors duration-200',
                  active ? 'bg-gold-400/15 text-gold-300' : 'bg-ink-800 text-muted',
                )}
              >
                {o.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** On/off pill, for picking several options (teams). */
export function ToggleChip({ label, checked, onChange }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
        checked
          ? 'border-gold-400/70 bg-gold-400/10 text-gold-200'
          : 'border-ink-600 text-muted hover:border-ink-500 hover:text-bone',
      )}
    >
      <span
        className={cn(
          'grid size-4 place-items-center rounded-full border transition-colors',
          checked ? 'border-gold-400 bg-gold-400 text-ink-950' : 'border-ink-500',
        )}
      >
        {checked && <Icon name="check" className="size-3" />}
      </span>
      {label}
    </button>
  )
}

/**
 * Left column of an editor: back link, page title, then the main image.
 * On wide screens the editor fills the viewport and only the right column scrolls (no sticky,
 * which jittered), so this card simply stays put. It is exactly as tall as the editor, and the image
 * (SingleImagePicker with `fill`) shrinks to the free space, so the card never needs a scrollbar.
 */
export function EditorAside({ back, heading, title, hint, children }) {
  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-ink-700 bg-ink-900 p-5 xl:h-full xl:min-h-0 xl:overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-ink-700/70 pb-4">
        {back}
        <h1 className="line-clamp-2 font-display text-2xl leading-tight font-semibold" title={heading}>
          {heading}
        </h1>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
      </div>
      {children}
    </aside>
  )
}

/** Section of a form: heading, optional description, fields. */
export function FormSection({ title, description, className, children }) {
  return (
    <section className={cn('flex flex-col gap-5 rounded-xl border border-ink-700 bg-ink-900 p-5 sm:p-7', className)}>
      <header className="flex flex-col gap-1.5 border-b border-ink-700/70 pb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm leading-relaxed text-muted">{description}</p>}
      </header>
      {children}
    </section>
  )
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="self-start text-sm text-muted transition-colors hover:text-bone">
      ← {children}
    </Link>
  )
}

/** Format select. `allowEmpty` adds a "не вказано" option (stored as null). */
export function TypeSelect({ value, onChange, allowEmpty = false }) {
  const { t } = useTranslation()
  return (
    <Field label="Формат">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {allowEmpty && <option value="">Не вказано</option>}
        {PROJECT_TYPES.map((type) => (
          <option key={type} value={type}>
            {t(`types.${type}`, { lng: 'uk' })}
          </option>
        ))}
      </select>
    </Field>
  )
}

/**
 * Save bar pinned to the bottom of the screen: save / cancel / status on the left, delete on the right.
 * Fixed (not sticky) so it is always visible; it starts after the admin sidebar (md:w-60).
 * Renders a spacer of the same height so the last fields are not hidden behind it.
 */
export function SaveBar({ children }) {
  return (
    <>
      <div aria-hidden="true" className="h-16 xl:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-700 bg-ink-950 md:left-60">
        <div className="flex flex-wrap items-center gap-3 px-6 py-4 md:px-10">{children}</div>
      </div>
    </>
  )
}

/** Shown while useUnsavedGuard blocks a navigation. */
export function LeaveDialog({ onStay, onLeave }) {
  return (
    <div className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-ink-950/80 p-6 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        className="flex max-w-sm animate-fade-up flex-col gap-4 rounded-xl border border-ink-700 bg-ink-900 p-6"
      >
        <h2 className="text-lg font-semibold">Є незбережені зміни</h2>
        <p className="text-sm text-muted">Якщо піти зі сторінки, їх буде втрачено.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onStay} className={primaryButton}>
            Залишитись
          </button>
          <button type="button" onClick={onLeave} className={secondaryButton}>
            Піти без збереження
          </button>
        </div>
      </div>
    </div>
  )
}
