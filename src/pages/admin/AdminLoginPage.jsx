import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'
import { Scrap } from '@/shared/ui/Scrap'
import { useSeo } from '@/shared/lib/useSeo'
import { useAuth, useSignIn } from '@/features/auth/hooks'

const inputClass =
  'w-full rounded-sm border border-ink-700 bg-ink-950 px-3 py-2 text-sm text-bone placeholder:text-muted/60 transition-colors focus:border-gold-400/70 focus:outline-none'

export default function AdminLoginPage() {
  useSeo({ title: 'Вхід · Клаптик', noindex: true })
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <Scrap seed="login" tone="dark" edges={['top', 'right', 'bottom', 'left']} className="w-full max-w-sm" innerClassName="flex flex-col gap-5 px-8 py-10">
        <h1 className="font-display text-2xl font-semibold">Вхід в адмінку</h1>
        {isSupabaseConfigured ? (
          <LoginForm />
        ) : (
          <p className="text-sm text-muted">
            Supabase ще не підключено, тому входу поки немає. У режимі розробки (<code>npm run dev</code>) адмінка відкривається
            без пароля.
          </p>
        )}
        <Link to="/" className="text-sm text-gold-300 hover:text-gold-200">
          ← На сайт
        </Link>
      </Scrap>
    </div>
  )
}

function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const target = location.state?.from ?? '/admin'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const auth = useAuth()
  const signIn = useSignIn()

  if (auth.data?.isAdmin) return <Navigate to={target} replace />

  const submit = (event) => {
    event.preventDefault()
    signIn.mutate({ email: email.trim(), password }, { onSuccess: () => navigate(target, { replace: true }) })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted">Email</span>
        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted">Пароль</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </label>
      {signIn.isError && <p className="text-sm text-red-300">{loginError(signIn.error)}</p>}
      <button
        type="submit"
        disabled={signIn.isPending}
        className="rounded-sm bg-gold-400 px-4 py-2 text-sm font-semibold text-ink-950 transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {signIn.isPending ? 'Входимо...' : 'Увійти'}
      </button>
    </form>
  )
}

function loginError(error) {
  if (error?.code === 'invalid_credentials') return 'Неправильний email або пароль.'
  if (error?.code === 'email_not_confirmed') return 'Email ще не підтверджено.'
  return 'Не вдалося увійти. Спробуйте ще раз.'
}
