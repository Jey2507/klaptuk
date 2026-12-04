import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Footer } from './components/Footer'
import { Header } from './components/Header'

export function PublicLayout() {
  const { pathname, hash } = useLocation()

  // New page: start at the top, unless we are heading to a #section.
  // Braces matter: newer browsers return a Promise from scrollTo, and React
  // would treat any returned value as a cleanup function.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
