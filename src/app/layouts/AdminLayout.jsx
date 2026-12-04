import { Link, NavLink, Outlet } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'
import { cn } from '@/shared/lib/cn'

// The admin is for Klaptuk only, so its UI is Ukrainian-only on purpose.
const NAV = [
  { to: '/admin', label: 'Огляд', end: true },
  { to: '/admin/showreel', label: 'Відео' },
  { to: '/admin/projects', label: 'Озвучення' },
  { to: '/admin/posters', label: 'Постери' },
  { to: '/admin/pages', label: 'Сторінки' },
]

export function AdminLayout() {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 border-b border-ink-700 bg-ink-900 p-5 md:w-60 md:border-r md:border-b-0">
        <Link to="/admin" className="font-display text-lg font-semibold">
          Клаптик <span className="text-gold-400">admin</span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto no-scrollbar md:flex-col">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-sm px-3 py-2 text-sm whitespace-nowrap transition-colors',
                  isActive ? 'bg-gold-400 font-semibold text-ink-950' : 'text-muted hover:bg-ink-800 hover:text-bone',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="mt-auto text-sm text-muted hover:text-bone">
          ← На сайт
        </Link>
      </aside>

      <main className="flex-1 overflow-x-auto p-6 md:p-10">
        {!isSupabaseConfigured && (
          <div className="mb-8 rounded-sm border border-gold-500/40 bg-gold-400/10 px-4 py-3 text-sm text-gold-200">
            Демо-режим: дані беруться з <code>src/content/*.json</code>, редагування увімкнеться після підключення Supabase.
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
