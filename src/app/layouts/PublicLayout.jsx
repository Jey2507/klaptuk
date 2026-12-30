import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { scrollToTarget, startSmoothScroll, stopSmoothScroll } from '@/shared/lib/smooth-scroll'
import { Footer } from './components/Footer'
import { Header } from './components/Header'

export function PublicLayout() {
  const { pathname, hash } = useLocation()

  // Smooth wheel scrolling on the public site only (the admin keeps native scrolling).
  useEffect(() => {
    startSmoothScroll()
    return stopSmoothScroll
  }, [])

  // Klaptuk's request: a right click or long press on an image does nothing (no save / open / share menu),
  // except on posters, which mark themselves with [data-saveable]. iOS also needs the CSS touch-callout rule (index.css).
  useEffect(() => {
    const onContextMenu = (e) => {
      const img = e.target instanceof Element ? e.target.closest('img') : null
      if (img && !img.closest('[data-saveable]')) e.preventDefault()
    }
    document.addEventListener('contextmenu', onContextMenu)
    return () => document.removeEventListener('contextmenu', onContextMenu)
  }, [])

  // New page: start at the top, unless we are heading to a #section.
  // Braces matter: newer browsers return a Promise from scrollTo, and React
  // would treat any returned value as a cleanup function.
  useEffect(() => {
    if (!hash) scrollToTarget(0, { smooth: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <div data-protect-images className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
