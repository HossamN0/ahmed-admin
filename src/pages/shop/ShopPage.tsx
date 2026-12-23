import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { nextSort, updateRow, useRow, useRows, type Row } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SaveBar, SiteLink, SortList } from '../../components/Editor'
import JsonForm, { type Json } from '../../components/form/JsonForm'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'
import { lookLabels, lookTemplates, milestoneFields, newShopFields, shopFields, shopKinds, spots } from '../../schemas/shop'

const kindName = Object.fromEntries(shopKinds)
const spotName = Object.fromEntries(spots)

function Preview({ r }: { r: Row }) {
  const look = (r.look ?? {}) as { emoji?: string; colors?: string[]; bg?: string }
  if (r.kind === 'color') return <span className="block h-11 w-11 rounded-full ring-2 ring-white/30" style={{ background: `linear-gradient(135deg,${(look.colors ?? []).join(',')})` }} />
  if (r.kind === 'background') return <span className="block h-11 w-16 rounded-lg ring-1 ring-white/30" style={{ background: look.bg }} />
  return <span className="text-4xl">{look.emoji}</span>
}

export default function ShopPage() {
  const nav = useNavigate()
  const q = useRows('shop_items')
  const ms = useRows('streak_milestones', { order: 'days' })
  const [kind, setKind] = useState('color')
  const rows = (q.data ?? []).filter((r) => r.kind === kind)
  return (
    <>
      <PageHeader
        title="🧸 متجر النجوم والسلسلة"
        desc="الحاجات اللي الطفل بيشتريها بنجومه لفانوس وأوضته، وجوايز سلسلة الأيام. رتّب بالأسهم وادخل على أي حاجة تعدّلها."
        actions={
          <>
            <SiteLink path="/room" />
            <NewButton label="حاجة جديدة" table="shop_items" fields={newShopFields} base={{ sort: nextSort(q.data), active: true, price: 20 }} prepare={(r) => ({ ...r, look: lookTemplates[String(r.kind)] ?? {} })} onCreated={(r) => nav(`/shop/${r.slug}`)} />
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="النوع">
        {shopKinds.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`rounded-full px-4 py-1.5 text-sm font-bold ${kind === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l} <span className="opacity-70">({ar((q.data ?? []).filter((r) => r.kind === k).length)})</span>
          </button>
        ))}
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="shop_items"
          pk="slug"
          rows={rows}
          empty="مفيش حاجات من النوع ده"
          render={(r) => (
            <Link to={`/shop/${r.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <span className="grid w-16 shrink-0 place-items-center"><Preview r={r} /></span>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold">
                  {String(r.title)} {!r.active && <Badge tone="gray">مخفي</Badge>}
                </div>
                <div className="text-sm text-lilac">
                  {kindName[String(r.kind)]}
                  {r.kind === 'decor' ? ` • ${spotName[String((r.look as { spot?: string })?.spot)] ?? ''}` : ''}
                </div>
              </div>
              <span className="shrink-0 text-lg font-extrabold text-gold-200">{Number(r.price) ? `⭐ ${ar(Number(r.price))}` : 'ببلاش'}</span>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-gold-200">🔥 جوايز سلسلة الأيام</h2>
          <NewButton label="جايزة جديدة" table="streak_milestones" fields={milestoneFields} base={{ icon: '🔥', stars: 10 }} onCreated={(r) => nav(`/shop/milestones/${r.id}`)} />
        </div>
        <p className="mb-3 text-sm text-lilac">الطفل بياخد الجايزة لما يلعب العدد ده من الأيام ورا بعض (مرة واحدة لكل جايزة).</p>
        {ms.isLoading ? (
          <Loading />
        ) : ms.error ? (
          <ErrorBox message={ms.error.message} />
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {(ms.data ?? []).map((m) => (
              <li key={String(m.id)}>
                <Link to={`/shop/milestones/${m.id}`} className="card flex items-center gap-3 p-3 hover:ring-1 hover:ring-gold-400/50">
                  <span className="text-3xl">{String(m.icon)}</span>
                  <div className="flex-1">
                    <div className="font-extrabold">{String(m.title)}</div>
                    <div className="text-sm text-lilac">{ar(Number(m.days))} يوم ورا بعض</div>
                  </div>
                  <span className="font-extrabold text-gold-200">+⭐ {ar(Number(m.stars))}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export function ShopItemPage() {
  const { slug } = useParams()
  const nav = useNavigate()
  const q = useRow('shop_items', 'slug', slug)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الحاجة دي مش موجودة" />
  const r = q.data
  return (
    <>
      <Crumbs items={[['متجر النجوم', '/shop'], [String(r.title)]]} />
      <RecordEditor key={slug} table="shop_items" pk="slug" row={r} fields={shopFields} title={String(r.title)} sitePath="/room" />
      <LookEditor key={`${slug}-${r.kind}-${JSON.stringify(r.look)}`} row={r} />
      <DeleteZone table="shop_items" pk="slug" id={slug!} name={String(r.title)} warning="هتختفي من المتجر، والأطفال اللي اشتروها هيخسروها (من غير ما النجوم ترجع). الأحسن تخفيها بدل ما تمسحها." onDeleted={() => nav('/shop')} />
    </>
  )
}

function LookEditor({ row }: { row: Row }) {
  const qc = useQueryClient()
  const kind = String(row.kind)
  const saved = (row.look ?? {}) as Json
  const base: Json = Object.keys(saved as object).length ? saved : (lookTemplates[kind] ?? {})
  const [draft, setDraft] = useState<Json>(base)
  const [done, setDone] = useState(false)
  const save = useMutation({
    mutationFn: () => updateRow('shop_items', 'slug', row.slug as string, { look: draft }),
    onSuccess: async () => {
      await qc.invalidateQueries()
      setDone(true)
      setTimeout(() => setDone(false), 2500)
    },
  })
  const d = draft as { spot?: string }
  return (
    <section className="mt-6">
      <SaveBar title="🎨 الشكل" dirty={JSON.stringify(draft) !== JSON.stringify(saved)} pending={save.isPending} saved={done} onRevert={() => setDraft(base)} onSave={() => save.mutate()} sticky={false} extra={<button type="button" onClick={() => setDraft(lookTemplates[kind] ?? {})} className="rounded-full border border-white/20 px-3 py-1 text-sm font-bold">ابدأ من الأول</button>} />
      {save.error && <ErrorBox message={save.error.message} />}
      <div className="card space-y-3 p-5">
        <div className="flex items-center gap-3"><span className="text-sm text-lilac">معاينة:</span><Preview r={{ ...row, look: draft }} /></div>
        {kind === 'decor' && (
          <label className="block">
            <span className="mb-1 block text-sm font-bold">مكانه في الأوضة</span>
            <select className="input" value={d.spot ?? ''} onChange={(e) => setDraft({ ...(draft as object), spot: e.target.value } as Json)}>
              {spots.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
        )}
        <JsonForm value={kind === 'decor' ? Object.fromEntries(Object.entries(draft as object).filter(([k]) => k !== 'spot')) as Json : draft} onChange={(v) => setDraft(kind === 'decor' ? ({ ...(v as object), spot: d.spot } as Json) : v)} labels={lookLabels} />
      </div>
    </section>
  )
}

export function MilestonePage() {
  const { id } = useParams()
  const nav = useNavigate()
  const q = useRow('streak_milestones', 'id', id)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الجايزة دي مش موجودة" />
  return (
    <>
      <Crumbs items={[['متجر النجوم', '/shop'], [String(q.data.title)]]} />
      <RecordEditor key={id} table="streak_milestones" pk="id" row={q.data} fields={milestoneFields} title={`${q.data.icon} ${q.data.title}`} sitePath="/room" />
      <DeleteZone table="streak_milestones" pk="id" id={id!} name={String(q.data.title)} warning="الجايزة هتختفي. الأطفال اللي أخدوها قبل كده نجومهم هتفضل." onDeleted={() => nav('/shop')} />
    </>
  )
}
