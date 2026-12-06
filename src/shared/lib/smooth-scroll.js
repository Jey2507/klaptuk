import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * Smooth wheel scrolling for the public site (Lenis). A mouse wheel on Windows jumps
 * ~100px per notch, which reads as jerky; Lenis eases those steps instead.
 * Touch and trackpads keep their native scrolling, reduced motion turns it off.
 * The admin never starts it.
 */
let lenis = null

export function startSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.12,
    // Scrollable boxes inside the page (showreel playlist) scroll on their own first.
    allowNestedScroll: true,
    // Modals (<dialog>) lock the page and scroll natively.
    prevent: (node) => node.nodeName === 'DIALOG',
  })
}

export function stopSmoothScroll() {
  lenis?.destroy()
  lenis = null
}

/**
 * Scrolls to an element (respecting its scroll-margin) or to a y position.
 * Goes through Lenis when it runs, so programmatic jumps use the same easing as the wheel.
 */
export function scrollToTarget(target, { smooth = true } = {}) {
  if (target == null) return
  if (lenis) {
    lenis.scrollTo(target, { immediate: !smooth, duration: smooth ? 1.1 : undefined, force: true })
    return
  }
  const behavior = smooth ? 'smooth' : 'auto'
  if (typeof target === 'number') window.scrollTo({ top: target, behavior })
  else target.scrollIntoView({ behavior })
}
