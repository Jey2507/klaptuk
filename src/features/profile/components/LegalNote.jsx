import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'

/**
 * Small legal text in a popover above its button: it overlays the page instead of
 * pushing the layout, so opening it does not resize the cards. Closes on outside click or Escape.
 */
export function LegalNote({ text, label }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => !root.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={root} className="relative self-start text-xs text-muted">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn('inline-flex items-center gap-1.5 rounded-sm transition-colors duration-200 hover:text-bone', open && 'text-bone')}
      >
        <Icon name="info" className="size-3.5" />
        {label}
      </button>
      {open && (
        <p
          role="note"
          className="absolute bottom-full left-0 z-20 mb-2 w-72 max-w-[calc(100vw-3rem)] animate-fade-up rounded-md border border-ink-600 bg-ink-800 p-3 leading-relaxed text-bone/80 shadow-xl shadow-black/40"
        >
          {text}
        </p>
      )}
    </div>
  )
}
