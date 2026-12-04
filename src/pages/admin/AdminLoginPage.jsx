import { Link } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'
import { Scrap } from '@/shared/ui/Scrap'

/**
 * TODO(supabase): email magic link or password login via supabase.auth,
 * then redirect to /admin.
 */
export default function AdminLoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <Scrap seed="login" tone="dark" edges={['top', 'right', 'bottom', 'left']} className="w-full max-w-sm" innerClassName="flex flex-col gap-5 px-8 py-10">
        <h1 className="font-display text-2xl font-semibold">Вхід в адмінку</h1>
        {isSupabaseConfigured ? (
          <p className="text-sm text-muted">Форма входу ще в розробці.</p>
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
