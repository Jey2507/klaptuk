/** Shared class names and helpers for admin forms. Every control is h-10 so rows line up. */

export const inputClass =
  'h-10 w-full rounded-md border border-ink-700 bg-ink-950 px-3 text-[0.95rem] text-bone placeholder:text-muted/50 transition-colors hover:border-ink-600 focus:border-gold-400/70 focus:ring-2 focus:ring-gold-400/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50'

const button =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-40'

export const primaryButton = `${button} bg-gold-400 px-5 text-ink-950 hover:bg-gold-300`

export const secondaryButton = `${button} border border-ink-600 bg-ink-800/50 text-bone/85 hover:border-ink-500 hover:text-bone`

export const dangerButton = `${button} border border-red-400/30 text-red-300 hover:border-red-400/60 hover:bg-red-400/10`

/** Frame for the image in EditorAside (use with `fill`): 2:3, fixed size when stacked, fills the free height on xl. */
export const asideFrame = 'aspect-[2/3] h-80 max-w-full xl:h-full xl:max-h-[26rem]'

/** Readable message for an error thrown by Supabase or our own code. */
export const errorText = (error) => error?.message || 'Щось пішло не так. Спробуйте ще раз.'
