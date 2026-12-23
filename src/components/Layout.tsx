import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { nav } from '../nav'
import { logout } from '../lib/auth'

const SITE = import.meta.env.VITE_SITE_URL as string | undefined

// الهيكل: قايمة على اليمين + المحتوى
// عنصرين ليهم نفس الصفحة وبيفرق بينهم الـ query (زي الحسابات والحضانات)
const sameQuery = (to: string, search: string) => (to.includes('?') ? search.includes(to.split('?')[1]) : !/[?&]t=/.test(search))

export default function Layout({ email }: { email?: string }) {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const { pathname } = loc
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[16rem_1fr]">
      {/* شريط الموبايل */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gold-400/20 bg-night-900/95 px-4 py-2 md:hidden">
        <Brand />
        <button onClick={() => setOpen((v) => !v)} aria-label="القائمة" aria-expanded={open} className="rounded-xl border border-gold-400/50 px-3 py-1.5 text-xl text-gold-300">
          ☰
        </button>
      </header>

      <aside
        className={`${open ? 'block' : 'hidden'} fixed inset-x-0 top-[3.25rem] bottom-0 z-10 overflow-y-auto bg-night-900 p-4 md:sticky md:top-0 md:block md:h-screen md:border-l md:border-gold-400/20`}
      >
        <div className="mb-6 hidden md:block">
          <Brand />
        </div>
        <nav aria-label="أقسام لوحة التحكم" className="space-y-5">
          {nav.map((g) => (
            <div key={g.title}>
              <p className="mb-1 px-3 text-xs font-bold tracking-wide text-lilac/70">{g.title}</p>
              {g.items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.to === '/' || it.to === '/fun'}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-2 font-bold transition ${
                      isActive && sameQuery(it.to, loc.search) ? 'btn-gold' : it.ready ? 'text-gold-100 hover:bg-white/5' : 'text-white/40 hover:bg-white/5'
                    }`
                  }
                >
                  <span aria-hidden>{it.icon}</span>
                  <span className="flex-1">{it.label}</span>
                  {!it.ready && <span className="rounded-full bg-white/10 px-2 text-[10px]">قريبًا</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="mt-8 space-y-2 border-t border-gold-400/20 pt-4 text-sm">
          {SITE && (
            <a href={SITE} target="_blank" rel="noreferrer" className="block rounded-xl px-3 py-2 font-bold text-gold-200 hover:bg-white/5">
              ↗ فتح الموقع
            </a>
          )}
          <p className="truncate px-3 text-white/60" dir="ltr">
            {email}
          </p>
          <button onClick={() => logout()} className="w-full rounded-xl px-3 py-2 text-right font-bold text-rose-200 hover:bg-rose-500/10">
            ⏏ تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2">
      <img src="/mascot.webp" alt="" className="mascot-img h-10" />
      <div className="leading-tight">
        <div className="text-xl font-extrabold text-gold-300">فانوس</div>
        <div className="text-xs font-bold text-lilac">لوحة التحكم</div>
      </div>
    </div>
  )
}
