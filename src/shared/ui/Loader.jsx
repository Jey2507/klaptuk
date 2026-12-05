import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'

/** Thin track with a gold glint running along it. The same motif as the page loader. */
export function LoaderTrack({ className }) {
  return (
    <span aria-hidden="true" className={cn('relative block h-0.5 w-28 overflow-hidden rounded-full bg-ink-700', className)}>
      <span className="absolute inset-y-0 left-0 w-2/5 animate-loader-slide rounded-full bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
    </span>
  )
}

/** Inline loading state for a block of content: the track plus a quiet label. */
export function Loader({ label, className }) {
  const { t } = useTranslation()
  return (
    <div role="status" className={cn('flex animate-fade-in flex-col items-center gap-3 py-10 [animation-delay:150ms]', className)}>
      <LoaderTrack />
      <span className="text-sm text-muted">{label ?? t('common.loading')}</span>
    </div>
  )
}
