import { useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useRows } from '../../lib/db'
import { Crumbs } from '../../components/Editor'
import { Badge, ErrorBox, Loading, ar, dateAr } from '../../components/ui'
import { states, type State } from './UsersPage'
import { useSession } from '../../lib/auth'
import { AccountCard, ChildrenCard, TicketsCard, type Family } from './FamilyCards'

const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '')

type Detail = Family & {
  email: string
  created_at: string
  last_sign_in_at: string | null
  confirmed: boolean
  providers: string[]
  name: string | null
  phone: string | null
  is_admin: boolean
  subscription: { status: string; state: State; plan: string | null; period_end: string; cancel: boolean; created_at: string } | null
  trial: { plan: string; started_at: string } | null
  stats: { stars: number; lessons: number; games: number; cartoons: number; last_activity: string | null }
  recent: { lesson_key: string; activity: string; stars: number; updated_at: string }[]
}

const rpc = async (fn: string, args: Record<string, unknown>) => {
  const { data, error } = await supabase.rpc(fn as never, args as never)
  if (error) throw new Error(error.message)
  return data as unknown
}
const actName: Record<string, string> = { watch: 'شاهد', listen: 'سمع', trace: 'تتبّع', choose: 'اختيار', game: 'لعب', play: 'لعب', say: 'نطق' }
const dt = (d: string) => new Date(d).toLocaleString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 text-lg font-extrabold text-gold-200">{title}</h2>
      {children}
    </section>
  )
}

export default function UserPage() {
  const { id } = useParams()
  const q = useQuery({ queryKey: ['parent', id], queryFn: () => rpc('admin_parent', { p_id: id }) as Promise<Detail | null> })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const u = q.data
  if (!u) return <ErrorBox message="الحساب ده مش موجود (يمكن اتمسح)" />
  const st = u.subscription?.state ?? 'none'
  return (
    <>
      <Crumbs items={[['الحسابات', '/users'], [u.name || u.email]]} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold text-gold-200">{u.name || 'من غير اسم'}</h1>
        <Badge tone={states[st].tone}>{states[st].label}</Badge>
        {u.account.type === 'nursery' && <Badge tone="blue">🏫 {u.account.org_name || 'حضانة'}</Badge>}
        {u.is_admin && <Badge tone="blue">أدمن</Badge>}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Profile u={u} />
        <Subscription u={u} />
        <AccountCard key={JSON.stringify(u.account)} f={u} />
        <Card title="⭐ تقدّم الحساب كله">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['نجمة', u.stats.stars],
              ['درس', u.stats.lessons],
              ['مرة لعب', u.stats.games],
              ['كرتون', u.stats.cartoons],
            ].map(([l, n]) => (
              <div key={l} className="rounded-xl bg-night-950/60 p-3 text-center">
                <div className="text-2xl font-extrabold text-gold-200">{ar(Number(n))}</div>
                <div className="text-xs text-lilac">{l}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-lilac">آخر نشاط: {u.stats.last_activity ? dt(u.stats.last_activity) : 'لسه مفيش'}</p>
        </Card>
        <Card title="🕘 آخر حاجات عملها">
          {!u.recent.length ? (
            <p className="text-lilac">لسه مفيش نشاط</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {u.recent.map((r, i) => (
                <li key={i} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 odd:bg-white/5">
                  <span className="truncate" dir="ltr">
                    {r.lesson_key}
                  </span>
                  <span className="shrink-0 text-lilac">
                    {actName[r.activity] ?? r.activity} • {'⭐'.repeat(r.stars)} • {dateAr(r.updated_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <div className="mt-5 space-y-5">
        <ChildrenCard f={u} />
        <TicketsCard f={u} />
      </div>
      <AdminRole u={u} />
      <Danger u={u} />
    </>
  )
}

function Profile({ u }: { u: Detail }) {
  const qc = useQueryClient()
  const [name, setName] = useState(u.name ?? '')
  const [phone, setPhone] = useState(u.phone ?? '')
  const [msg, setMsg] = useState<string | null>(null)
  const save = useMutation({
    mutationFn: () => {
      if (phone.trim() && !/^\+?[0-9]{8,15}$/.test(phone.trim())) throw new Error('رقم الموبايل لازم يكون أرقام بس (٨ لـ ١٥ رقم)')
      return rpc('admin_update_parent', { p_id: u.id, p_name: name, p_phone: phone })
    },
    onSuccess: async () => {
      setMsg('✓ اتحفظ')
      setTimeout(() => setMsg(null), 2500)
      await qc.invalidateQueries()
    },
  })
  const reset = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.resetPasswordForEmail(u.email, { redirectTo: SITE ? `${SITE}/reset-password` : undefined })
      if (error) throw new Error(/rate|seconds/i.test(error.message) ? 'استنى شوية وجرّب تاني (فيه حد للإيميلات)' : error.message)
    },
  })
  const dirty = name !== (u.name ?? '') || phone !== (u.phone ?? '')
  return (
    <Card title="👤 بيانات الحساب">
      <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-lilac">الإيميل</dt>
        <dd dir="ltr" className="break-all text-start">
          {u.email} {u.confirmed ? '✅' : '⏳ مش متأكد'}
        </dd>
        <dt className="text-lilac">طريقة الدخول</dt>
        <dd>{u.providers.map((p) => ({ email: 'إيميل وكلمة مرور', google: 'Google', apple: 'Apple' })[p] ?? p).join('، ') || '—'}</dd>
        <dt className="text-lilac">سجّل</dt>
        <dd>{dt(u.created_at)}</dd>
        <dt className="text-lilac">آخر دخول</dt>
        <dd>{u.last_sign_in_at ? dt(u.last_sign_in_at) : '—'}</dd>
      </dl>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate()
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-bold text-lilac">اسم ولي الأمر</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold text-lilac">الموبايل</span>
          <input className="input" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+201000000000" />
        </label>
        {save.error && <ErrorBox message={save.error.message} />}
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={!dirty || save.isPending} className="btn-gold rounded-full px-5 py-1.5 font-extrabold disabled:opacity-40">
            حفظ
          </button>
          {msg && (
            <span role="status" className="font-bold text-emerald-300">
              {msg}
            </span>
          )}
          {u.providers.includes('email') && (
            <button type="button" onClick={() => reset.mutate()} disabled={reset.isPending || reset.isSuccess} className="ms-auto rounded-full border border-white/20 px-4 py-1.5 text-sm font-bold disabled:opacity-50">
              {reset.isSuccess ? '✓ اتبعت إيميل' : '📧 ابعت إيميل تغيير كلمة المرور'}
            </button>
          )}
        </div>
        {reset.error && <ErrorBox message={reset.error.message} />}
      </form>
    </Card>
  )
}

const addDays = (from: Date, d: number) => new Date(from.getTime() + d * 86400000)
const toLocal = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

function Subscription({ u }: { u: Detail }) {
  const qc = useQueryClient()
  const plans = useRows('plans', { select: 'slug, title, period, trial_days, sort' })
  const s = u.subscription
  const [plan, setPlan] = useState(s?.plan ?? '')
  const [status, setStatus] = useState(s && s.status !== 'expired' ? s.status : 'active')
  const [end, setEnd] = useState(toLocal(s && new Date(s.period_end) > new Date() ? new Date(s.period_end) : addDays(new Date(), 30)))
  const [msg, setMsg] = useState<string | null>(null)
  const set = useMutation({
    mutationFn: (v: { status: string; end: Date }) => rpc('admin_set_subscription', { p_id: u.id, p_plan: plan || null, p_status: v.status, p_end: v.end.toISOString() }),
    onSuccess: async () => {
      setMsg('✓ الاشتراك اتظبط')
      setTimeout(() => setMsg(null), 2500)
      await qc.invalidateQueries()
    },
  })
  const base = s && new Date(s.period_end) > new Date() ? new Date(s.period_end) : new Date()
  return (
    <Card title="💳 الاشتراك">
      {s ? (
        <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-lilac">الحالة</dt>
          <dd>
            <Badge tone={states[s.state].tone}>{states[s.state].label}</Badge>
          </dd>
          <dt className="text-lilac">الخطة</dt>
          <dd>{plans.data?.find((p) => p.slug === s.plan)?.title as string ?? s.plan ?? '—'}</dd>
          <dt className="text-lilac">{s.state === 'expired' ? 'انتهى' : s.state === 'canceling' ? 'هيقف في' : 'بيتجدّد/بينتهي'}</dt>
          <dd>{dt(s.period_end)}</dd>
          {u.trial && (
            <>
              <dt className="text-lilac">التجربة المجانية</dt>
              <dd>استخدمها {dateAr(u.trial.started_at)}</dd>
            </>
          )}
        </dl>
      ) : (
        <p className="mb-4 text-lilac">مفيش اشتراك. {u.trial ? 'استخدم التجربة المجانية قبل كده.' : 'لسه مجربش التجربة المجانية.'}</p>
      )}
      <div className="rounded-xl bg-night-950/60 p-3">
        <p className="mb-2 text-sm font-bold">تظبيط يدوي (هدية، تعويض، أو دفع برّه الموقع)</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {[
            ['+ شهر', 30],
            ['+ ٣ شهور', 90],
            ['+ سنة', 365],
          ].map(([l, d]) => (
            <button key={l} type="button" disabled={set.isPending} onClick={() => set.mutate({ status: 'active', end: addDays(base, Number(d)) })} className="rounded-full bg-emerald-500/20 px-4 py-1.5 text-sm font-bold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50">
              {l}
            </button>
          ))}
          {s && s.state !== 'expired' && (
            <button
              type="button"
              disabled={set.isPending}
              onClick={() => confirm('الاشتراك هيقف دلوقتي والطفل هيرجع للمحتوى المجاني بس. متأكد؟') && set.mutate({ status: 'expired', end: new Date() })}
              className="rounded-full bg-rose-500/20 px-4 py-1.5 text-sm font-bold text-rose-100 hover:bg-rose-500/30 disabled:opacity-50"
            >
              إنهاء دلوقتي
            </button>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <label>
            <span className="mb-1 block text-xs font-bold text-lilac">الخطة</span>
            <select className="input" value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value="">— مفيش —</option>
              {(plans.data ?? []).map((p) => (
                <option key={String(p.slug)} value={String(p.slug)}>
                  {String(p.title)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-bold text-lilac">الحالة</span>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">مشترك</option>
              <option value="trialing">تجربة مجانية</option>
              <option value="canceled">لاغي (لحد آخر المدة)</option>
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-bold text-lilac">لحد إمتى</span>
            <input className="input" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <button type="button" disabled={set.isPending || !end} onClick={() => set.mutate({ status, end: new Date(end) })} className="btn-gold mt-3 rounded-full px-5 py-1.5 font-extrabold disabled:opacity-50">
          {set.isPending ? 'بيحفظ…' : 'حفظ الاشتراك'}
        </button>
        {msg && (
          <span role="status" className="ms-3 font-bold text-emerald-300">
            {msg}
          </span>
        )}
        {set.error && (
          <div className="mt-2">
            <ErrorBox message={set.error.message} />
          </div>
        )}
        <p className="mt-2 text-xs text-gold-200/80">💡 "تجربة مجانية" بتفتح المحتوى زي الاشتراك. التعديل اليدوي بيتسجّل في سجل التعديلات.</p>
      </div>
    </Card>
  )
}

function Danger({ u }: { u: Detail }) {
  const nav = useNavigate()
  const qc = useQueryClient()
  const [typed, setTyped] = useState('')
  const del = useMutation({
    mutationFn: () => rpc('admin_delete_parent', { p_id: u.id }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['parents'] })
      nav('/users')
    },
  })
  if (u.is_admin) return null
  return (
    <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/5 p-4">
      <h3 className="font-extrabold text-rose-200">منطقة الخطر</h3>
      <p className="mt-1 text-sm text-rose-100/80">مسح الحساب هيمسح بياناته ونجوم الطفل واشتراكه نهائيًا. اكتب الإيميل للتأكيد:</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <input className="input min-w-0 flex-1" dir="ltr" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="اكتب الإيميل للتأكيد" placeholder={u.email} />
        <button type="button" disabled={typed.trim().toLowerCase() !== u.email.toLowerCase() || del.isPending} onClick={() => del.mutate()} className="rounded-full bg-rose-500 px-5 py-2 font-bold text-white disabled:opacity-40">
          {del.isPending ? 'بيمسح…' : 'مسح الحساب نهائيًا'}
        </button>
      </div>
      {del.error && (
        <div className="mt-2">
          <ErrorBox message={del.error.message} />
        </div>
      )}
    </div>
  )
}

function AdminRole({ u }: { u: Detail }) {
  const qc = useQueryClient()
  const me = useSession().session?.user.id
  const set = useMutation({
    mutationFn: (on: boolean) => rpc('admin_set_admin', { p_id: u.id, p_on: on }),
    onSuccess: () => qc.invalidateQueries(),
  })
  if (me === u.id) return null
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-sky-400/30 bg-sky-500/5 p-4">
      <div className="min-w-0 flex-1">
        <h3 className="font-extrabold text-sky-200">🛡️ صلاحية الأدمن</h3>
        <p className="text-sm text-sky-100/80">{u.is_admin ? 'الحساب ده أدمن: يقدر يدخل اللوحة ويعدّل كل حاجة.' : 'لو خليته أدمن هيقدر يدخل اللوحة ويعدّل كل حاجة في الموقع.'}</p>
      </div>
      <button
        type="button"
        disabled={set.isPending}
        onClick={() => confirm(u.is_admin ? 'تشيل صلاحية الأدمن من الحساب ده؟' : `تخلّي ${u.email} أدمن؟ هيقدر يعدّل كل حاجة.`) && set.mutate(!u.is_admin)}
        className={`rounded-full px-5 py-2 font-bold disabled:opacity-50 ${u.is_admin ? 'border border-rose-400/60 text-rose-200' : 'bg-sky-500/80 text-white'}`}
      >
        {u.is_admin ? 'شيل صلاحية الأدمن' : 'خليه أدمن'}
      </button>
      {set.error && <div className="w-full"><ErrorBox message={set.error.message} /></div>}
    </div>
  )
}
