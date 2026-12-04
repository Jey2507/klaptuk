/** Shared class names and helpers for admin forms. */

export const inputClass =
  'w-full rounded-sm border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-bone placeholder:text-muted/60 transition-colors focus:border-gold-400/70 focus:outline-none'

export const primaryButton =
  'rounded-sm bg-gold-400 px-5 py-2 text-sm font-semibold text-ink-950 transition-opacity hover:opacity-90 disabled:opacity-40'

export const secondaryButton =
  'rounded-sm border border-ink-700 px-4 py-2 text-sm text-muted transition-colors hover:border-ink-600 hover:text-bone disabled:opacity-40'

export const dangerButton =
  'rounded-sm border border-red-400/30 px-4 py-2 text-sm text-red-300 transition-colors hover:border-red-400/60 hover:bg-red-400/10 disabled:opacity-40'

/** Readable message for an error thrown by Supabase or our own code. */
export const errorText = (error) => error?.message || 'Щось пішло не так. Спробуйте ще раз.'
