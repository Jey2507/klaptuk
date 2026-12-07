import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { linkIcon, serviceLabel } from '@/shared/lib/link-icon'
import { Icon } from './Icon'

/** Small modal asking whether to leave the site. The "go" button is a real link, so it opens in a new tab. */
function ConfirmDialog({ url, onClose }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  const service = serviceLabel(url)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100vw-2rem)] max-w-sm animate-fade-up rounded-lg border border-ink-700 bg-ink-900 p-0 text-bone backdrop:animate-fade-in backdrop:bg-ink-950/85"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink-600 bg-ink-800">
            <Icon name={linkIcon(url)} className="size-5" />
          </span>
          <h3 id={titleId} className="leading-snug font-semibold">
            {t('confirmLink.title', { service })}
          </h3>
        </div>
        <p className="text-sm break-all text-muted">{url}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-ink-600 px-3.5 py-2 text-sm font-semibold transition-colors duration-200 hover:border-gold-400 hover:text-gold-300"
          >
            {t('confirmLink.cancel')}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            onClick={onClose}
            autoFocus
            className="rounded-md bg-gold-400 px-3.5 py-2 text-sm font-semibold text-ink-950 transition-colors duration-200 hover:bg-gold-300"
          >
            {t('confirmLink.go')}
          </a>
        </div>
      </div>
    </dialog>
  )
}

/**
 * An external link that asks for confirmation before leaving the site.
 * Without JS (or with a modifier key / middle click) it still works as a plain link.
 */
export function ConfirmLink({ url, className, children }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={className}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          setOpen(true)
        }}
      >
        {children}
      </a>
      {open && <ConfirmDialog url={url} onClose={() => setOpen(false)} />}
    </>
  )
}
