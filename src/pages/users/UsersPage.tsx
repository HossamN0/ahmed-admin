import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { Badge, ErrorBox, Loading, PageHeader, ar, dateAr } from '../../components/ui'

export type State = 'active' | 'trialing' | 'canceling' | 'expired' | 'none'
export const states: Record<State, { label: string; tone: 'green' | 'blue' | 'gold' | 'red' | 'gray' }> = {
  active: { label: 'مشترك', tone: 'green' },
  trialing: { label: 'تجربة مجانية', tone: 'blue' },
  canceling: { label: 'لاغي (لحد آخر المدة)', tone: 'gold' },
  expired: { label: 'منتهي', tone: 'red' },
  none: { label: 'مجاني', tone: 'gray' },
}
type Parent = { id: string; email: string; parent_name: string | null; account_type: 'parent' | 'nursery'; org_name: string; kids: number; phone: string | null; created_at: string; last_sign_in_at: string | null; state: State; plan: string | null; current_period_end: string | null; stars: number; is_admin: boolean }
type Page = { total: number; counts: Partial<Record<State, number>> | null; types: Partial<Record<'parent' | 'nursery', number>> | null; rows: Parent[] }
const PAGE = 30

export default function UsersPage() {
  const [sp, setSp] = useSearchParams()
  const status = (sp.get('s') ?? 'all') as State | 'all'
  const type = sp.get('t') ?? 'all'
  const [text, setText] = useState(sp.get('q') ?? '')
  const q = sp.get('q') ?? ''
  // البحث بيستنى نص ثانية بعد آخر حرف
  useEffect(() => {
    const t = setTimeout(() => text !== q && setSp((p) => (text ? (p.set('q', text), p) : (p.delete('q'), p)), { replace: true }), 350)
    return () => clearTimeout(t)
  }, [text, q, setSp])
  const list = useInfiniteQuery({
    queryKey: ['parents', q, status, type],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.rpc('admin_parents', { p_q: q, p_status: status, p_limit: PAGE, p_offset: pageParam, p_type: type })
      if (error) throw new Error(error.message)
      return data as unknown as Page
    },
    getNextPageParam: (last, all) => (all.length * PAGE < last.total ? all.length * PAGE : undefined),
  })
  const first = list.data?.pages[0]
  const rows = list.data?.pages.flatMap((p) => p.rows) ?? []
  const counts = first?.counts ?? {}
  const all = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0)
  return (
    <>
      <PageHeader
        title={type === 'nursery' ? '🏫 الحضانات' : '👨‍👩‍👧 الحسابات والأطفال'}
        desc="كل الحسابات المسجّلة. دوّر بالإيميل أو الاسم أو اسم الحضانة، وادخل على أي حساب تشوف أطفاله وتظبط اشتراكه وحدّه."
      />
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="نوع الحساب">
        {[
          ['all', 'كل الحسابات', (first?.types?.parent ?? 0) + (first?.types?.nursery ?? 0)],
          ['parent', '👨‍👩‍👧 أولياء أمور', first?.types?.parent ?? 0],
          ['nursery', '🏫 حضانات', first?.types?.nursery ?? 0],
        ].map(([k, l, n]) => (
          <button
            key={k}
            role="tab"
            aria-selected={type === k}
            onClick={() => setSp((p) => (k === 'all' ? p.delete('t') : p.set('t', String(k)), p.delete('s'), p), { replace: true })}
            className={`rounded-xl px-4 py-2 font-extrabold ${type === k ? 'bg-gold-400/25 text-gold-100 ring-1 ring-gold-400' : 'bg-white/5 hover:bg-white/10'}`}
          >
            {l} <span className="opacity-70">({ar(Number(n))})</span>
          </button>
        ))}
      </div>
      <input className="input mb-3" type="search" placeholder="🔍 دوّر بالإيميل أو الاسم أو الموبايل أو اسم الحضانة" value={text} onChange={(e) => setText(e.target.value)} aria-label="بحث" />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="الحالة">
        {(['all', ...Object.keys(states)] as (State | 'all')[]).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={status === k}
            onClick={() => setSp((p) => (k === 'all' ? p.delete('s') : p.set('s', k), p), { replace: true })}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${status === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}
          >
            {k === 'all' ? 'الكل' : states[k].label} <span className="opacity-70">({ar(k === 'all' ? all : (counts[k] ?? 0))})</span>
          </button>
        ))}
      </div>
      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorBox message={list.error.message} onRetry={() => list.refetch()} />
      ) : !rows.length ? (
        <p className="card p-8 text-center text-lilac">مفيش حسابات بالبحث ده</p>
      ) : (
        <>
          <p className="mb-2 text-sm text-lilac">{ar(first!.total)} حساب</p>
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id}>
                <Link to={`/users/${r.id}`} className="card flex flex-wrap items-center gap-3 p-3 hover:ring-1 hover:ring-gold-400/50">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-400/15 text-lg font-extrabold text-gold-200">{(r.parent_name || r.email || '?').trim()[0]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold">
                      {r.account_type === 'nursery' ? `🏫 ${r.org_name || 'حضانة'}` : r.parent_name || 'من غير اسم'} {r.is_admin && <Badge tone="blue">أدمن</Badge>}
                    </div>
                    <div className="truncate text-sm text-lilac" dir="ltr">
                      {r.email}
                      {r.phone ? ` • ${r.phone}` : ''}
                    </div>
                  </div>
                  <div className="text-end text-xs text-lilac">
                    <div>
                      {r.account_type === 'nursery' ? '🎒' : '🧒'} {ar(r.kids)} • ⭐ {ar(r.stars)}
                    </div>
                    <div>سجّل {dateAr(r.created_at)}</div>
                  </div>
                  <Badge tone={states[r.state].tone}>{states[r.state].label}</Badge>
                </Link>
              </li>
            ))}
          </ul>
          {list.hasNextPage && (
            <button type="button" onClick={() => list.fetchNextPage()} disabled={list.isFetchingNextPage} className="mx-auto mt-4 block rounded-full border border-white/20 px-6 py-2 font-bold disabled:opacity-50">
              {list.isFetchingNextPage ? 'بيحمّل…' : 'عرض المزيد'}
            </button>
          )}
        </>
      )}
    </>
  )
}
