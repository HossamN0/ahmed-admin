import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { nextSort, useRow, useRows } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SiteLink, SortList } from '../../components/Editor'
import { Thumb } from '../../components/form/Fields'
import { ErrorBox, Loading, PageHeader } from '../../components/ui'
import { cardFields, cardSections, newCardFields } from '../../schemas/settings'

export default function CardsPage() {
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const section = sp.get('s') === 'learn_featured' ? 'learn_featured' : 'home_latest'
  const meta = cardSections[section]
  const q = useRows('content_items', { eq: { section } })
  return (
    <>
      <PageHeader title="🃏 الكروت المختارة" desc="الكروت اللي بتظهر في الرئيسية (أحدث المحتوى) وفي Learn (دروس مختارة). رتّبها، غيّر صورتها أو عنوانها، أو ضيف كارت جديد." />
      <div role="tablist" className="mb-5 flex flex-wrap items-center gap-2">
        {Object.entries(cardSections).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={section === k} onClick={() => setSp({ s: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${section === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {v.icon} {v.name}
          </button>
        ))}
        <div className="ms-auto flex gap-2">
          <SiteLink path={meta.page} />
          <NewButton label="كارت جديد" table="content_items" fields={newCardFields} base={{ section, sort: nextSort(q.data), tags: [] }} onCreated={(r) => nav(`/cards/${r.id}`)} />
        </div>
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="content_items"
          pk="id"
          rows={q.data!}
          empty="مفيش كروت. الجزء ده هيختفي من الصفحة"
          render={(c) => (
            <Link to={`/cards/${c.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <Thumb path={c.thumbnail as string} />
              <div className="min-w-0 flex-1">
                <div className="font-extrabold">{String(c.title)}</div>
                <div className="truncate text-sm text-lilac" dir="ltr">
                  {String(c.link ?? '—')}
                </div>
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}
    </>
  )
}

export function CardPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const q = useRow('content_items', 'id', id)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الكارت ده مش موجود" />
  const section = String(q.data.section)
  const meta = cardSections[section]
  const back = `/cards?s=${section}`
  return (
    <>
      <Crumbs items={[['الكروت المختارة', back], [String(q.data.title)]]} />
      <RecordEditor key={id} table="content_items" pk="id" row={q.data} fields={cardFields} title={`🃏 ${q.data.title}`} sitePath={meta?.page} />
      <DeleteZone table="content_items" pk="id" id={id!} name={String(q.data.title)} warning="الكارت هيختفي من الصفحة." onDeleted={() => nav(back)} />
    </>
  )
}
