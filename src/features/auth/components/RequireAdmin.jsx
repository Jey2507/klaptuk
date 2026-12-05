import { Navigate, Outlet, useLocation } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'
import { PageLoader } from '@/shared/ui/PageLoader'
import { useAuth, useSignOut } from '../hooks'

/**
 * Guards /admin routes.
 *
 * Without Supabase (demo mode) the admin is open in dev and closed in production.
 * With Supabase it needs a session whose user is listed in the `admins` table.
 */
export function RequireAdmin() {
  if (!isSupabaseConfigured) {
    return import.meta.env.DEV ? <Outlet /> : <Navigate to="/admin/login" replace />
  }
  return <SessionGuard />
}

function SessionGuard() {
  const location = useLocation()
  const { data, isPending, isError, refetch, isFetching } = useAuth()

  if (isPending) return <PageLoader label="Перевіряємо вхід..." />
  if (isError || !data.user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (!data.isAdmin) return <NoAccess email={data.user.email} onRetry={refetch} retrying={isFetching} />
  return <Outlet />
}

function NoAccess({ email, onRetry, retrying }) {
  const signOut = useSignOut()
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="flex max-w-sm flex-col gap-4 rounded-lg border border-ink-700 bg-ink-900 p-8 text-sm">
        <h1 className="text-xl font-semibold">Немає доступу</h1>
        <p className="text-muted">
          Акаунт <span className="text-bone">{email}</span> увійшов, але не має прав адміністратора.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={retrying}
            onClick={() => onRetry()}
            className="rounded-sm bg-gold-400 px-4 py-2 font-semibold text-ink-950 transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {retrying ? 'Перевіряємо...' : 'Перевірити ще раз'}
          </button>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            className="rounded-sm border border-ink-700 px-4 py-2 text-muted transition-colors hover:text-bone"
          >
            Вийти
          </button>
        </div>
      </div>
    </div>
  )
}
