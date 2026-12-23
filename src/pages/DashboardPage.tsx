import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Badge, ErrorBox, Loading, PageHeader, ar, dateAr } from '../components/ui'

type Stats = {
  parents: number
  parents_week: number
  guests: number
  subscribers: number
  trials: number
  canceling: number
  active_kids_week: number
  stars_week: number
  content: Record<'categories' | 'topics' | 'stories' | 'activities' | 'words' | 'items' | 'songs' | 'cartoons' | 'games', number>
  signups: { day: string; n: number }[]
  recent_parents: { email: string; name: string | null; created_at: string; status: string | null }[]
}

const contentLabels: { key: keyof Stats['content']; label: string; icon: string }[] = [
  { key: 'categories', label: 'أقسام', icon: '🗂️' },
  { key: 'topics', label: 'مواضيع', icon: '📚' },
  { key: 'stories', label: 'قصص ودروس', icon: '📖' },
  { key: 'activities', label: 'دروس تفاعلية', icon: '🧩' },
  { key: 'items', label: 'حروف وأرقام', icon: '🔤' },
  { key: 'words', label: 'كلمات', icon: '💬' },
  { key: 'songs', label: 'أناشيد', icon: '🎵' },
  { key: 'cartoons', label: 'كرتون', icon: '📺' },
  { key: 'games', label: 'ألعاب', icon: '🎮' },
]

type Family = {
  children: number
  nurseries: number
  students: number
  classes: number
  active_children_week: number
  tickets_open: number
  tickets_week: number
  worksheets: number
  prints_week: number
  top_worksheets: { title: string; prints: number }[]
}

// الأطفال والحضانات والدعم وأوراق العمل
function FamilyRow() {
  const q = useQuery({
    queryKey: ['admin-family-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_family_stats' as never)
      if (error) throw new Error(error.message)
      return data as unknown as Family
    },
  })
  if (q.isLoading) return null
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const f = q.data!
  return (
    <>
      <section aria-label="الأطفال والحضانات" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon="🧒" label="أطفال في حسابات العيلة" value={f.children} note={`${ar(f.active_children_week)} طفل وطالب نشيط الأسبوع ده`} to="/users?t=parent" />
        <Stat icon="🏫" label="حضانات" value={f.nurseries} note={`${ar(f.students)} طالب في ${ar(f.classes)} فصل`} to="/users?t=nursery" />
        <Stat icon="💬" label="رسايل دعم مستنية رد" value={f.tickets_open} note={`${ar(f.tickets_week)} رسالة الأسبوع ده`} to="/support" alert={f.tickets_open > 0} />
        <Stat icon="🖨️" label="ورقة اتطبعت الأسبوع ده" value={f.prints_week} note={`من ${ar(f.worksheets)} ورقة عمل`} to="/worksheets" />
      </section>
      {f.top_worksheets.length > 0 && (
        <section className="card p-5">
          <h2 className="mb-3 text-xl font-extrabold">أكتر أوراق اتطبعت (آخر ٣٠ يوم)</h2>
          <ol className="space-y-2">
            {f.top_worksheets.map((w, i) => (
              <li key={w.title} className="flex items-center gap-3">
                <span className="w-6 text-center font-extrabold text-gold-300">{ar(i + 1)}</span>
                <span className="w-40 truncate font-bold sm:w-56">{w.title}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-gold-400" style={{ width: `${(w.prints / f.top_worksheets[0].prints) * 100}%` }} />
                </span>
                <span className="w-12 text-end text-sm text-lilac">{ar(w.prints)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  )
}

export default function DashboardPage() {
  const q = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_stats')
      if (error) throw new Error(error.message)
      return data as unknown as Stats
    },
  })

  return (
    <>
      <PageHeader title="الرئيسية" desc="نظرة سريعة على فانوس النهارده" />
      {q.isLoading ? <Loading /> : q.error ? <ErrorBox message={q.error.message} onRetry={() => q.refetch()} /> : q.data && <Dashboard s={q.data} />}
    </>
  )
}

function Dashboard({ s }: { s: Stats }) {
  const max = Math.max(1, ...s.signups.map((d) => d.n))
  return (
    <div className="space-y-6">
      <section aria-label="أرقام سريعة" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon="👨‍👩‍👧" label="حسابات مسجّلة" value={s.parents} note={`+${ar(s.parents_week)} الأسبوع ده`} />
        <Stat icon="👑" label="مشتركين" value={s.subscribers} note={`${ar(s.trials)} في التجربة المجانية`} />
        <Stat icon="🧒" label="أطفال اتعلّموا الأسبوع ده" value={s.active_kids_week} note={`${ar(s.guests)} زائر من غير حساب`} />
        <Stat icon="⭐" label="نجوم الأسبوع ده" value={s.stars_week} note={s.canceling ? `${ar(s.canceling)} اشتراك هيتلغي` : 'مفيش إلغاءات'} />
      </section>
      <FamilyRow />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5">
          <h2 className="mb-4 text-xl font-extrabold">التسجيلات في آخر ١٤ يوم</h2>
          <div className="flex h-44 items-end gap-1.5" role="img" aria-label="رسم بياني للتسجيلات اليومية">
            {s.signups.map((d) => (
              <div key={d.day} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${dateAr(d.day)}: ${d.n}`}>
                <span className="text-xs font-bold text-gold-200 opacity-0 transition group-hover:opacity-100">{ar(d.n)}</span>
                <div className="w-full rounded-t-md bg-gold-400/80 transition group-hover:bg-gold-300" style={{ height: `${Math.max(4, (d.n / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-white/50">
            <span>{dateAr(s.signups[0]?.day ?? new Date())}</span>
            <span>النهارده</span>
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">آخر المسجّلين</h2>
            <Link to="/users" className="text-sm font-bold text-gold-300 underline">
              الكل ←
            </Link>
          </div>
          {s.recent_parents.length === 0 ? (
            <p className="text-lilac">لسه مفيش حد سجّل</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {s.recent_parents.map((p) => (
                <li key={p.email} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{p.name || '—'}</p>
                    <p className="truncate text-sm text-white/60" dir="ltr">
                      {p.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-left">
                    {p.status === 'active' ? <Badge tone="green">مشترك</Badge> : p.status === 'trialing' ? <Badge tone="blue">تجربة</Badge> : <Badge tone="gray">مجاني</Badge>}
                    <p className="mt-0.5 text-xs text-white/50">{dateAr(p.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card p-5">
        <h2 className="mb-4 text-xl font-extrabold">المحتوى اللي على الموقع</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {contentLabels.map((c) => (
            <div key={c.key} className="rounded-2xl bg-night-950/60 p-3 text-center">
              <div className="text-2xl">{c.icon}</div>
              <div className="text-2xl font-extrabold text-gold-300">{ar(s.content[c.key])}</div>
              <div className="text-xs font-bold text-lilac">{c.label}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/60">
          تعديل المحتوى من الأقسام اللي في القايمة، وكل تعديل بيتسجّل في <Link to="/log" className="text-gold-300 underline">سجل التعديلات</Link>.
        </p>
      </section>
    </div>
  )
}

function Stat({ icon, label, value, note, to, alert }: { icon: string; label: string; value: number; note: string; to?: string; alert?: boolean }) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-lilac">{label}</span>
        <span className="text-2xl" aria-hidden>
          {icon}
        </span>
      </div>
      <div className="mt-1 text-4xl font-extrabold text-gold-300">{ar(value)}</div>
      <div className="text-xs text-white/60">{note}</div>
    </>
  )
  const cls = `card block p-4 ${alert ? 'ring-2 ring-rose-400/70' : ''}`
  return to ? (
    <Link to={to} className={`${cls} transition hover:ring-1 hover:ring-gold-400/60`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
