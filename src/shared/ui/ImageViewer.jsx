import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { Icon } from './Icon'

const MIN = 1
const MAX = 8
const STEP = 1.6
const DOUBLE_TAP_ZOOM = 2.5
const DOUBLE_TAP_MS = 300

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

const control =
  'grid size-11 place-items-center rounded-md text-bone/80 transition-colors duration-200 hover:bg-ink-800 hover:text-gold-300 disabled:pointer-events-none disabled:opacity-35'

/**
 * Fullscreen image viewer: the image fits the screen, then zooms with the wheel, pinch, double click/tap
 * or the +/- buttons, and pans by dragging. Esc or X closes it. Rendered in a portal as its own modal
 * dialog, so it stacks above another open dialog.
 *
 * Optional game hooks (the "Де лого?" posters):
 * - `onTap({ x, y }, rect)`: a single tap or click on the image, `x`/`y` in percent of it, `rect` its size on screen now;
 * - `overlay(scale)`: rendered over the image in the same transformed layer, so it pans and zooms with it;
 * - `toolbar`: extra content on the left of the top bar, `footer`: content at the bottom (replaces the hint).
 * `saveable` keeps the browser's image menu (right click, long press); the public site blocks it on other images.
 */
export function ImageViewer({ src, alt, onClose, onTap, overlay, toolbar, footer, saveable = false }) {
  const { t } = useTranslation()
  const dialogRef = useRef(null)
  const stageRef = useRef(null)
  const imgRef = useRef(null)
  const [view, setViewState] = useState({ scale: 1, x: 0, y: 0 })
  const viewRef = useRef(view)
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const lastTap = useRef(null)
  const multiTouch = useRef(false)
  // The image's layout box in the stage, for the overlay layer (same box, same transform).
  const [box, setBox] = useState(null)

  const measure = useCallback(() => {
    const img = imgRef.current
    if (img?.naturalWidth) setBox({ left: img.offsetLeft, top: img.offsetTop, width: img.offsetWidth, height: img.offsetHeight })
  }, [])

  /** Keeps the zoomed image covering the stage: no panning past its edges. */
  const setView = useCallback((next) => {
    const stage = stageRef.current
    const img = imgRef.current
    const scale = clamp(next.scale, MIN, MAX)
    let { x, y } = next
    if (stage && img) {
      const maxX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2)
      const maxY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2)
      x = clamp(x, -maxX, maxX)
      y = clamp(y, -maxY, maxY)
    }
    viewRef.current = { scale, x, y }
    setViewState(viewRef.current)
  }, [])

  /** Point relative to the stage center, the origin of the transform. */
  const toStage = useCallback((clientX, clientY) => {
    const r = stageRef.current.getBoundingClientRect()
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 }
  }, [])

  /** Zooms to `scale` keeping the image point under `p` (stage coords) in place. */
  const zoomAt = useCallback(
    (scale, p = { x: 0, y: 0 }) => {
      const cur = viewRef.current
      const s = clamp(scale, MIN, MAX)
      const k = s / cur.scale
      setView({ scale: s, x: p.x - (p.x - cur.x) * k, y: p.y - (p.y - cur.y) * k })
    },
    [setView],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.open && dialog.close()
  }, [])

  // Wheel needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const stage = stageRef.current
    const onWheel = (e) => {
      e.preventDefault()
      zoomAt(viewRef.current.scale * Math.exp(-e.deltaY * 0.0015), toStage(e.clientX, e.clientY))
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [zoomAt, toStage])

  // Re-clamp when the window is resized or rotated.
  useEffect(() => {
    const onResize = () => {
      measure()
      setView(viewRef.current)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [setView, measure])

  const startGesture = () => {
    const pts = [...pointers.current.values()]
    gesture.current =
      pts.length >= 2
        ? { kind: 'pinch', dist: dist(pts[0], pts[1]), mid: mid(pts[0], pts[1]), view: viewRef.current }
        : pts.length === 1
          ? { kind: 'pan', start: pts[0], view: viewRef.current }
          : null
  }

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, toStage(e.clientX, e.clientY))
    if (pointers.current.size === 1) {
      multiTouch.current = false
      lastTap.current = { ...lastTap.current, down: { x: e.clientX, y: e.clientY } }
    } else multiTouch.current = true // a pinch never ends in a tap
    startGesture()
    setDragging(true)
  }

  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, toStage(e.clientX, e.clientY))
    const g = gesture.current
    const pts = [...pointers.current.values()]
    if (g?.kind === 'pinch' && pts.length >= 2) {
      const m = mid(pts[0], pts[1])
      const s = clamp(g.view.scale * (dist(pts[0], pts[1]) / g.dist), MIN, MAX)
      const k = s / g.view.scale
      setView({ scale: s, x: m.x - (g.mid.x - g.view.x) * k, y: m.y - (g.mid.y - g.view.y) * k })
    } else if (g?.kind === 'pan') {
      setView({ ...g.view, x: g.view.x + pts[0].x - g.start.x, y: g.view.y + pts[0].y - g.start.y })
    }
  }

  const onPointerUp = (e) => {
    if (!pointers.current.has(e.pointerId)) return
    const p = toStage(e.clientX, e.clientY)
    pointers.current.delete(e.pointerId)
    startGesture()
    if (pointers.current.size > 0) return
    setDragging(false)

    // Double tap / double click: zoom in at that point, or back to fit.
    const down = lastTap.current?.down
    const isTap = down && !multiTouch.current && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8
    if (!isTap) return (lastTap.current = null)
    if (onTap) {
      // The stage holds the pointer capture, so the event target is the stage: check the image bounds instead.
      const r = imgRef.current.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 100
      const y = ((e.clientY - r.top) / r.height) * 100
      if (x >= 0 && x <= 100 && y >= 0 && y <= 100) onTap({ x, y }, r)
    }
    const now = performance.now()
    if (lastTap.current?.at && now - lastTap.current.at < DOUBLE_TAP_MS) {
      lastTap.current = null
      if (viewRef.current.scale > MIN) setView({ scale: MIN, x: 0, y: 0 })
      else zoomAt(DOUBLE_TAP_ZOOM, p)
    } else {
      lastTap.current = { at: now }
    }
  }

  const zoomed = view.scale > MIN

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={alt}
      data-saveable={saveable || undefined}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none animate-fade-in overflow-hidden border-0 bg-ink-950/95 p-0 text-bone backdrop:bg-ink-950/90"
    >
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          // Flex (not grid): percentage max sizes on the image resolve against the stage, so it fits the screen.
          'absolute inset-0 flex touch-none items-center justify-center overflow-hidden p-3 select-none sm:p-6',
          zoomed ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
        )}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          onLoad={measure}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          className={cn(
            'block h-auto max-h-full w-auto max-w-full min-w-0 object-contain will-change-transform',
            !dragging && 'transition-transform duration-200 ease-(--ease-soft)',
          )}
        />
        {overlay && box && (
          // Same box and transform as the image (transform-origin is the box center for both).
          <div
            className={cn(
              'pointer-events-none absolute will-change-transform',
              !dragging && 'transition-transform duration-200 ease-(--ease-soft)',
            )}
            style={{ ...box, transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          >
            {overlay(view.scale)}
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-end gap-2 bg-linear-to-b from-ink-950/80 to-transparent p-3 sm:p-4">
        {toolbar && <div className="pointer-events-auto mr-auto min-w-0">{toolbar}</div>}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1 rounded-lg border border-ink-700 bg-ink-900/85 p-1 backdrop-blur-sm">
          <button type="button" onClick={() => zoomAt(view.scale / STEP)} disabled={!zoomed} aria-label={t('viewer.zoomOut')} className={control}>
            <Icon name="zoomOut" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setView({ scale: MIN, x: 0, y: 0 })}
            disabled={!zoomed}
            aria-label={t('viewer.reset')}
            className="h-11 min-w-16 rounded-md px-2 text-sm font-semibold tabular-nums text-bone/80 transition-colors duration-200 hover:bg-ink-800 hover:text-gold-300 disabled:pointer-events-none"
          >
            {Math.round(view.scale * 100)}%
          </button>
          <button type="button" onClick={() => zoomAt(view.scale * STEP)} disabled={view.scale >= MAX} aria-label={t('viewer.zoomIn')} className={control}>
            <Icon name="zoomIn" className="size-5" />
          </button>
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-ink-700" />
          <button type="button" onClick={onClose} aria-label={t('nav.close')} className={control}>
            <Icon name="close" className="size-6" />
          </button>
        </div>
      </div>

      {footer ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4">
          <div className="pointer-events-auto">{footer}</div>
        </div>
      ) : !zoomed && (
        <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink-950/80 px-3 py-1.5 text-center text-xs whitespace-nowrap text-bone/80 backdrop-blur-sm [@media(pointer:coarse)]:hidden">
          {t('viewer.hint')}
        </p>
      )}
    </dialog>,
    document.body,
  )
}
