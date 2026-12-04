/**
 * "Show all (N)" / "Show less" toggle under long lists.
 * pb-2 keeps the focus outline visible inside AnimatedHeight's overflow-clip.
 */
export function ShowMoreButton({ expanded, onToggle, moreLabel, lessLabel }) {
  return (
    <div className="mt-10 flex justify-center pb-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="rounded-md border border-ink-600 px-6 py-2.5 text-sm font-semibold text-bone transition-colors hover:border-gold-400 hover:text-gold-300"
      >
        {expanded ? lessLabel : moreLabel}
      </button>
    </div>
  )
}
