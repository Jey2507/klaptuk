import { useLocalized } from '@/shared/i18n/useLocalized'
import { ExternalLinks } from './ExternalLinks'

/**
 * A side project in #about. Texts are short, so they are shown in full;
 * links stick to the bottom so the cards line up. `status` (optional, {uk,en})
 * marks paused or finished projects.
 */
export function ActivityCard({ activity }) {
  const { pick } = useLocalized()

  return (
    <article className="flex h-full flex-col gap-3 rounded-lg border border-ink-700 bg-ink-900 p-6 transition-colors duration-300 hover:border-ink-600">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-gold-400">{pick(activity.period)}</p>
        {activity.status && (
          <span className="rounded-full border border-ink-600 px-2 py-0.5 text-xs font-medium text-muted">
            {pick(activity.status)}
          </span>
        )}
      </div>
      <h4 className="text-xl leading-snug font-bold">{pick(activity.title)}</h4>
      <p className="text-[0.95rem] leading-relaxed text-bone/80">{pick(activity.text)}</p>
      <ExternalLinks links={activity.links} className="mt-auto pt-2" />
    </article>
  )
}
