import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/lib/cn'
import { previewUrl } from '@/shared/lib/image'
import { IconButton } from './media'
import { primaryButton, secondaryButton } from './form-styles'

const ZOOMS = [1, 2, 3, 4]
const DEFAULT_R = 4
const MIN_R = 0.5
const MAX_R = 20

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const round = (v) => Math.round(v * 100) / 100

/**
 * Marks where the Clan logos hide in one poster image ("Де лого?" game).
 * Click the image to add a circle, drag a circle to move it, the slider sets its size.
 * Spots are `{ x, y, r }` in percent of the image (x, r of its width, y of its height).
 * Works on a copy: "Готово" calls `onSave(logos)`, Esc or "Скасувати" drops the changes.
 */
export function LogoSpotEditor({ image, title, onSave, onClose }) {
  const src = image.file ? previewUrl(image.file) : image.url
  const [logos, setLogos] = useState(() => image.logos ?? [])
  const [selected, setSelected] = useState(logos.length ? 0 : null)
  const [zoom, setZoom] = useState(1)
  const [ratio, setRatio] = useState(null)
  const [viewport, setViewport] = useState(null)
  const scrollRef = useRef(null)
  const frameRef = useRef(null)
  const drag = useRef(null)
  const lastR = useRef(logos.at(-1)?.r ?? DEFAULT_R)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected != null && e.target.tagName !== 'INPUT') removeAt(selected)
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  })

  // The image fits the scroll area at 1x, zoom multiplies that size.
  useLayoutEffect(() => {
    const el = scrollRef.current
    const observer = new ResizeObserver(() => setViewport({ width: el.clientWidth, height: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const baseWidth = ratio && viewport ? Math.min(viewport.width - 16, (viewport.height - 16) * ratio) : null

  /** Pointer position in percent of the image. */
  const toPercent = (e) => {
    const r = frameRef.current.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, rect: r }
  }

  const update = (i, patch) => setLogos((list) => list.map((logo, j) => (j === i ? { ...logo, ...patch } : logo)))

  function removeAt(i) {
    setLogos((list) => list.filter((_, j) => j !== i))
    setSelected(null)
  }

  // A click (not a scroll) on the image adds a spot there.
  const add = (e) => {
    if (drag.current?.moved) return
    const { x, y } = toPercent(e)
    setLogos((list) => [...list, { x: round(clamp(x, 0, 100)), y: round(clamp(y, 0, 100)), r: lastR.current }])
    setSelected(logos.length)
  }

  const startDrag = (e, i) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    setSelected(i)
    const p = toPercent(e)
    drag.current = { i, start: p, logo: logos[i], moved: false }
  }
  const moveDrag = (e) => {
    const d = drag.current
    if (!d) return
    const p = toPercent(e)
    const dx = p.x - d.start.x
    const dy = p.y - d.start.y
    if (!d.moved && Math.hypot((dx / 100) * p.rect.width, (dy / 100) * p.rect.height) < 3) return
    d.moved = true
    update(d.i, { x: round(clamp(d.logo.x + dx, 0, 100)), y: round(clamp(d.logo.y + dy, 0, 100)) })
  }
  const endDrag = () => {
    // Keep `moved` until the click that follows the drag is ignored, then forget it.
    setTimeout(() => (drag.current = null))
  }

  const current = selected != null ? logos[selected] : null

  return createPortal(
    <div className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-ink-950/95 p-3 backdrop-blur-sm sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Де лого: ${title}`}
        className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-ink-700 bg-ink-900 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Де сховано лого</h2>
            <p className="max-w-2xl text-sm text-muted">
              Клацніть на зображення там, де лого. Коло можна перетягнути, а розмір змінити повзунком. Глядачам
              зараховується натискання всередині кола (на телефоні трохи ширше, щоб влучити пальцем).
            </p>
          </div>
          <IconButton label="Закрити без збереження" icon="close" onClick={onClose} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label="Масштаб" className="inline-flex h-10 rounded-md border border-ink-700 bg-ink-950 p-1">
            {ZOOMS.map((z) => (
              <button
                key={z}
                type="button"
                role="radio"
                aria-checked={zoom === z}
                onClick={() => setZoom(z)}
                className={cn(
                  'rounded-sm px-3 text-sm font-medium tabular-nums transition-colors',
                  zoom === z ? 'bg-ink-800 text-bone' : 'text-muted hover:text-bone',
                )}
              >
                {z}×
              </button>
            ))}
          </div>

          <ul className="flex flex-wrap gap-1.5">
            {logos.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  className={cn(
                    'h-10 rounded-full border px-3.5 text-sm font-medium transition-colors',
                    i === selected ? 'border-gold-400 bg-gold-400/10 text-gold-200' : 'border-ink-600 text-muted hover:text-bone',
                  )}
                >
                  Лого {i + 1}
                </button>
              </li>
            ))}
            {!logos.length && <li className="self-center text-sm text-muted">Ще жодного лого не позначено.</li>}
          </ul>

          {current && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-bone/80">
                Розмір
                <input
                  type="range"
                  min={MIN_R}
                  max={MAX_R}
                  step={0.25}
                  value={current.r}
                  onChange={(e) => {
                    const r = Number(e.target.value)
                    lastR.current = r
                    update(selected, { r })
                  }}
                  className="w-36 accent-gold-400"
                />
              </label>
              <button type="button" onClick={() => removeAt(selected)} className="text-sm text-red-300 hover:text-red-200">
                Прибрати лого {selected + 1}
              </button>
            </div>
          )}
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto rounded-md border border-ink-700 bg-ink-950 p-2">
          <div
            ref={frameRef}
            onClick={add}
            className="relative mx-auto cursor-crosshair select-none"
            style={{ width: baseWidth ? baseWidth * zoom : undefined }}
          >
            <img
              src={src}
              alt=""
              draggable={false}
              onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
              className={cn('block h-auto w-full', !baseWidth && 'max-h-[60vh] w-auto')}
            />
            {logos.map((logo, i) => (
              <span
                key={i}
                role="button"
                aria-label={`Лого ${i + 1}`}
                onPointerDown={(e) => startDrag(e, i)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'absolute grid cursor-move touch-none place-items-center rounded-full border-2',
                  i === selected ? 'border-gold-400 bg-gold-400/15' : 'border-red-500 bg-red-500/10',
                )}
                style={{
                  left: `${logo.x}%`,
                  top: `${logo.y}%`,
                  width: `${logo.r * 2}%`,
                  aspectRatio: '1',
                  marginLeft: `${-logo.r}%`,
                  marginTop: `${-logo.r}%`,
                }}
              >
                <span className="rounded-full bg-ink-950/85 px-1.5 text-[0.7rem] font-bold text-bone">{i + 1}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSave(logos)
              onClose()
            }}
            className={primaryButton}
          >
            Готово
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            Скасувати
          </button>
          <span className="text-xs text-muted">Зміни потрапляють на сайт після «Зберегти» внизу сторінки.</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
