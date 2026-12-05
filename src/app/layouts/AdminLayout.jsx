import { Link, NavLink, Outlet, useNavigate, useNavigation } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'
import { cn } from '@/shared/lib/cn'
import { useAuth, useSignOut } from '@/features/auth/hooks'
import { LoaderTrack } from '@/shared/ui/Loader'
import { useSeo } from '@/shared/lib/useSeo'

// The admin is for Klaptuk only, so its UI is Ukrainian-only on purpose.
const NAV = [
  { to: '/admin', label: 'Огляд', end: true },
  { to: '/admin/hero', label: 'Головний екран' },
  { to: '/admin/showreel', label: 'Відео' },
  { to: '/admin/projects', label: 'Озвучення' },
  { to: '/admin/posters', label: 'Постери' },
]

export function AdminLayout() {
  useSeo({ title: 'Адмінка · Клаптик', noindex: true })
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <NavigationProgress />
      <aside className="flex shrink-0 flex-col gap-6 border-b border-ink-700 bg-ink-900 p-5 md:sticky md:top-0 md:h-dvh md:w-60 md:self-start md:overflow-y-auto md:border-r md:border-b-0">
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
        <div className="mt-auto flex flex-col gap-3 text-sm">
          {isSupabaseConfigured && <AccountBox />}
          <Link to="/" className="text-muted transition-colors hover:text-bone">
            ← На сайт
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 md:p-10">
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

/** Gold glint across the top edge while the next admin page (a lazy chunk) is loading. */
function NavigationProgress() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null
  return <LoaderTrack className="fixed! inset-x-0 top-0 z-50 h-0.5 w-full! animate-fade-in rounded-none bg-transparent [animation-delay:120ms]" />
}

function AccountBox() {
  const navigate = useNavigate()
  const { data } = useAuth()
  const signOut = useSignOut()
  return (
    <div className="flex flex-col gap-2 border-t border-ink-700 pt-4">
      <span className="truncate text-xs text-muted" title={data?.user?.email}>
        {data?.user?.email}
      </span>
      <button
        type="button"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate(undefined, { onSuccess: () => navigate('/admin/login', { replace: true }) })}
        className="self-start rounded-sm border border-ink-700 px-3 py-1.5 text-muted transition-colors hover:text-bone disabled:opacity-40"
      >
        Вийти
      </button>
    </div>
  )
}
