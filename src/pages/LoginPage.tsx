import { useState, type FormEvent } from 'react'
import { login, logout } from '../lib/auth'

// دخول الأدمن — مفيش تسجيل حساب جديد من هنا
export default function LoginPage({ notAdmin }: { notAdmin?: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) return setErr('اكتب الإيميل وكلمة المرور')
    setBusy(true)
    setErr(await login(email, password))
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="card w-full max-w-sm p-6">
        <img src="/mascot.webp" alt="" className="mascot-img mx-auto h-24" />
        <h1 className="mt-2 text-center text-2xl font-extrabold text-gold-200">لوحة تحكم فانوس</h1>
        {notAdmin ? (
          <div className="mt-4 text-center">
            <p role="alert" className="rounded-xl bg-rose-500/15 p-3 font-bold text-rose-100">الحساب ده مش أدمن، فمينفعش يدخل لوحة التحكم.</p>
            <button onClick={() => logout()} className="mt-4 rounded-full border border-gold-400/60 px-5 py-2 font-bold text-gold-200">
              دخول بحساب تاني
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 space-y-3">
            {err && (
              <p role="alert" className="rounded-xl bg-rose-500/15 p-3 text-center font-bold text-rose-100">
                {err}
              </p>
            )}
            <label className="block">
              <span className="mb-1 block text-sm font-bold text-lilac">الإيميل</span>
              <input className="input" type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-bold text-lilac">كلمة المرور</span>
              <input className="input" type="password" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button disabled={busy} className="btn-gold w-full rounded-full py-2.5 text-lg font-extrabold disabled:opacity-60">
              {busy ? 'لحظة…' : 'دخول'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
