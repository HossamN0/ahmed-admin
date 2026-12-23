// تفاصيل العيلة/الحضانة في صفحة الحساب: النوع والحد، الأطفال بإحصائياتهم، الفصول، ورسايل الدعم
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { Badge, ErrorBox, ar, dateAr } from '../../components/ui'

export type Kid = { id: string; name: string; avatar: string; color: string; created_at: string; age: number | null; daily_minutes: number | null; class_id: string | null; stars: number; week_seconds: number; total_seconds: number; favorite: string | null; last_seen: string | null }
export type Klass = { id: string; name: string; icon: string; color: string; teacher: string | null; students: number }
export type Family = {
  id: string
  account: { type: 'parent' | 'nursery'; limit: number; org_name: string }
  children: Kid[]
  classes: Klass[]
  assignments: number
  tickets: { id: string; topic: string; status: string; created_at: string }[]
}

const kinds: Record<string, string> = { lesson: '🧩 الدروس', story: '📖 القصص', vocab: '💬 الكلمات', concept: '💡 المفاهيم', song: '🎵 الأناشيد', cartoon: '📺 الكرتون', game: '🎮 الألعاب', activity: '✏️ الأنشطة', worksheet: '🖨️ أوراق العمل' }
const mins = (s: number) => (s < 60 ? 'أقل من دقيقة' : `${ar(Math.round(s / 60))} دقيقة`)

const rpc = async (fn: string, args: Record<string, unknown>) => {
  const { error } = await supabase.rpc(fn as never, args as never)
  if (error) throw new Error(error.message)
}

function Card({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-gold-200">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function AccountCard({ f }: { f: Family }) {
  const qc = useQueryClient()
  const [type, setType] = useState(f.account.type)
  const [limit, setLimit] = useState(String(f.account.limit))
  const [org, setOrg] = useState(f.account.org_name)
  const [ok, setOk] = useState(false)
  const save = useMutation({
    mutationFn: () => rpc('admin_set_account', { p_id: f.id, p_type: type, p_limit: Number(limit), p_org: org }),
    onSuccess: async () => {
      setOk(true)
      setTimeout(() => setOk(false), 2500)
      await qc.invalidateQueries()
    },
  })
  const dirty = type !== f.account.type || Number(limit) !== f.account.limit || org !== f.account.org_name
  return (
    <Card title={f.account.type === 'nursery' ? '🏫 حساب حضانة' : '👨‍👩‍👧 حساب ولي أمر'}>
      <p className="mb-3 text-sm text-lilac">
        {ar(f.children.length)} من {ar(f.account.limit)} {f.account.type === 'nursery' ? `طالب • ${ar(f.classes.length)} فصل • ${ar(f.assignments)} واجب` : 'أطفال'}
      </p>
      <form
        aria-label="نوع الحساب والحد"
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate()
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-bold">نوع الحساب</span>
          <select
            className="input"
            value={type}
            onChange={(e) => {
              const t = e.target.value as Family['account']['type']
              setType(t)
              setLimit(String(t === 'nursery' ? Math.max(120, f.children.length) : Math.max(3, f.children.length)))
            }}
          >
            <option value="parent">ولي أمر</option>
            <option value="nursery">حضانة / مدرسة</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">أقصى عدد أطفال</span>
          <input className="input" type="number" min={1} max={type === 'nursery' ? 500 : 10} value={limit} onChange={(e) => setLimit(e.target.value)} />
        </label>
        {type === 'nursery' && (
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-bold">اسم الحضانة</span>
            <input className="input" maxLength={80} value={org} onChange={(e) => setOrg(e.target.value)} />
          </label>
        )}
        <div className="flex items-center gap-3 sm:col-span-2">
          <button className="btn-gold rounded-full px-5 py-2 font-bold disabled:opacity-50" disabled={!dirty || save.isPending}>
            {save.isPending ? 'بيحفظ…' : 'احفظ'}
          </button>
          {ok && <span className="font-bold text-emerald-300">✓ اتحفظ</span>}
        </div>
        {save.error && (
          <div className="sm:col-span-2">
            <ErrorBox message={save.error.message} />
          </div>
        )}
      </form>
      <p className="mt-3 text-xs text-lilac">💡 ولي الأمر: لحد ١٠ أطفال (العادي ٣). الحضانة: لحد ٥٠٠ طالب (العادي ١٢٠).</p>
    </Card>
  )
}

export function ChildrenCard({ f }: { f: Family }) {
  const nursery = f.account.type === 'nursery'
  const [cls, setCls] = useState('all')
  const kids = f.children.filter((k) => cls === 'all' || (cls === 'none' ? !k.class_id : k.class_id === cls))
  const className = Object.fromEntries(f.classes.map((c) => [c.id, `${c.icon} ${c.name}`]))
  return (
    <Card title={nursery ? '🎒 الطلاب' : '🧒 الأطفال'}>
      {nursery && f.classes.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="الفصل">
          {[['all', `الكل (${ar(f.children.length)})`], ...f.classes.map((c) => [c.id, `${c.icon} ${c.name} (${ar(c.students)})`]), ['none', 'من غير فصل']].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={cls === k} onClick={() => setCls(k)} className={`rounded-full px-3 py-1 text-xs font-bold ${cls === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
              {l}
            </button>
          ))}
        </div>
      )}
      {!kids.length ? (
        <p className="text-lilac">{nursery ? 'لسه مفيش طلاب هنا' : 'لسه مضافش أطفال'}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {kids.map((k) => (
            <KidRow key={k.id} k={k} cls={k.class_id ? className[k.class_id] : null} />
          ))}
        </ul>
      )}
    </Card>
  )
}

function KidRow({ k, cls }: { k: Kid; cls: string | null }) {
  const qc = useQueryClient()
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState(k.name)
  const [sure, setSure] = useState(false)
  const done = async () => {
    setEdit(false)
    setSure(false)
    await qc.invalidateQueries()
  }
  const rename = useMutation({ mutationFn: () => rpc('admin_update_child', { p_id: k.id, p_name: name }), onSuccess: done })
  const del = useMutation({ mutationFn: () => rpc('admin_delete_child', { p_id: k.id }), onSuccess: done })
  return (
    <li className="rounded-2xl bg-night-950/60 p-3" data-kid={k.id}>
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl" style={{ background: k.color }}>
          {k.avatar}
        </span>
        <div className="min-w-0 flex-1">
          {edit ? (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                rename.mutate()
              }}
            >
              <input className="input py-1" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} aria-label="اسم الطفل" />
              <button className="btn-gold rounded-full px-3 text-sm font-bold" disabled={!name.trim() || rename.isPending}>
                حفظ
              </button>
            </form>
          ) : (
            <div className="font-extrabold">
              {k.name} {k.age != null && <span className="text-sm font-normal text-lilac">• {ar(k.age)} سنين</span>}
            </div>
          )}
          <div className="text-xs text-lilac">
            {cls ? `${cls} • ` : ''}
            {k.last_seen ? `آخر نشاط ${dateAr(k.last_seen)}` : 'لسه مالعبش'}
          </div>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-white/5 p-1.5">
          <b className="block text-base text-gold-200">⭐ {ar(k.stars)}</b>نجمة
        </div>
        <div className="rounded-lg bg-white/5 p-1.5">
          <b className="block text-sm text-gold-200">{mins(k.week_seconds)}</b>الأسبوع ده
        </div>
        <div className="rounded-lg bg-white/5 p-1.5">
          <b className="block text-sm text-gold-200">{k.favorite ? kinds[k.favorite] ?? k.favorite : '—'}</b>بيحب أكتر
        </div>
      </div>
      <p className="mt-2 text-xs text-lilac">
        وقت التعلّم كله: {mins(k.total_seconds)}
        {k.daily_minutes ? ` • حد الشاشة ${ar(k.daily_minutes)} دقيقة في اليوم` : ''}
      </p>
      {(rename.error || del.error) && <ErrorBox message={(rename.error ?? del.error)!.message} />}
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        <button type="button" onClick={() => (setEdit((v) => !v), setName(k.name))} className="rounded-full border border-white/20 px-3 py-1 font-bold">
          {edit ? 'إلغاء' : '✏️ تعديل الاسم'}
        </button>
        {sure ? (
          <>
            <button type="button" onClick={() => del.mutate()} disabled={del.isPending} className="rounded-full bg-rose-500/80 px-3 py-1 font-bold">
              أيوه امسح {k.name} وكل تقدّمه
            </button>
            <button type="button" onClick={() => setSure(false)} className="rounded-full border border-white/20 px-3 py-1 font-bold">
              لا
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setSure(true)} className="rounded-full border border-rose-400/40 px-3 py-1 font-bold text-rose-200">
            🗑️ مسح
          </button>
        )}
      </div>
    </li>
  )
}

export function TicketsCard({ f }: { f: Family }) {
  if (!f.tickets.length) return null
  return (
    <Card title="💬 رسايل الدعم" actions={<Link to="/support" className="text-sm font-bold text-gold-200 underline">كل الرسايل</Link>}>
      <ul className="space-y-1 text-sm">
        {f.tickets.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 odd:bg-white/5">
            <span>{t.topic}</span>
            <span className="flex items-center gap-2 text-lilac">
              {dateAr(t.created_at)} <Badge tone={t.status === 'open' ? 'gold' : 'green'}>{t.status === 'open' ? 'مفتوحة' : 'اتقفلت'}</Badge>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
