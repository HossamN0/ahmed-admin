import type { ReactNode } from 'react'

// عنوان الصفحة + وصف قصير + أزرار على الشمال
export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-extrabold text-gold-200">{title}</h1>
        {desc && <p className="mt-1 text-lilac">{desc}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

export function Loading({ label = 'بنجيب البيانات…' }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-[40vh] place-items-center text-center">
      <div>
        <img src="/mascot.webp" alt="" className="mascot-img mx-auto h-20 animate-bounce" />
        <p className="mt-2 font-bold text-gold-200">{label}</p>
      </div>
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-rose-500/15 p-4 text-rose-100 ring-1 ring-rose-400/40">
      <b>حصلت مشكلة:</b> {message}
      {onRetry && (
        <button onClick={onRetry} className="ms-3 rounded-full bg-rose-500/30 px-3 py-0.5 font-bold hover:bg-rose-500/50">
          جرّب تاني
        </button>
      )}
    </div>
  )
}

export function Badge({ tone = 'gold', children }: { tone?: 'gold' | 'green' | 'red' | 'gray' | 'blue'; children: ReactNode }) {
  const cls = {
    gold: 'bg-gold-400/20 text-gold-200',
    green: 'bg-emerald-500/20 text-emerald-200',
    red: 'bg-rose-500/20 text-rose-200',
    gray: 'bg-white/10 text-white/70',
    blue: 'bg-sky-500/20 text-sky-200',
  }[tone]
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{children}</span>
}

export const ar = (n: number) => n.toLocaleString('ar-EG')
export const dateAr = (d: string | Date) => new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })
