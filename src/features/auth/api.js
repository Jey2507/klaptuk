// The Supabase client is large; load it on demand so the public bundle stays small.
const client = () => import('@/shared/lib/supabase').then((m) => m.supabase)

/**
 * Current auth state: `{ user, isAdmin }`, or `{ user: null, isAdmin: false }` when signed out.
 * `isAdmin` comes from the `admins` table (RLS lets a user read only their own row).
 */
export async function getAuthState() {
  const supabase = await client()
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  const user = data.session?.user ?? null
  if (!user) return { user: null, isAdmin: false }

  const { data: row, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()
  if (adminError) throw adminError
  return { user, isAdmin: Boolean(row) }
}

export async function signIn({ email, password }) {
  const supabase = await client()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  const supabase = await client()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

/** Calls `callback` on sign in / sign out (also in other tabs). Returns an unsubscribe function. */
export function onAuthChange(callback) {
  let unsubscribe = null
  let cancelled = false
  client().then((supabase) => {
    if (cancelled) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') callback()
    })
    unsubscribe = () => data.subscription.unsubscribe()
  })
  return () => {
    cancelled = true
    unsubscribe?.()
  }
}
