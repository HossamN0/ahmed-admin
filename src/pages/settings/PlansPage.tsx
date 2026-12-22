import { Link, useNavigate, useParams } from 'react-router-dom'
import { nextSort, useRow, useRows } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SiteLink, SortList } from '../../components/Editor'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'
import { newPlanFields, planFields } from '../../schemas/settings'

export default function PlansPage() {
  const nav = useNavigate()
  const q = useRows('plans')
  return (
    <>
      <PageHeader
        title="💳 الخطط والأسعار"
        desc="الخطط اللي بتظهر في صفحة الاشتراك. رتّبها بالأسهم، وادخل على أي خطة تغيّر سعرها أو أيام التجربة."
        actions={
          <>
            <SiteLink path="/subscribe" />
            <NewButton label="خطة جديدة" table="plans" fields={newPlanFields} base={{ sort: nextSort(q.data), currency: 'جنيه', trial_days: 7, highlighted: false }} onCreated={(r) => nav(`/plans/${r.slug}`)} />
          </>
        }
      />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="plans"
          pk="slug"
          rows={q.data!}
          empty="مفيش خطط. صفحة الاشتراك هتبقى فاضية"
          render={(p) => (
            <Link to={`/plans/${p.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <span className="text-3xl">{String(p.icon)}</span>
              <div className="min-w-0 flex-1">
                <div className="text-lg font-extrabold">
                  {String(p.full_title)} {p.highlighted ? <Badge>مميّز</Badge> : null}
                </div>
                <div className="text-sm text-lilac">
                  {Number(p.trial_days) ? `تجربة ${ar(Number(p.trial_days))} أيام` : 'من غير تجربة'}
                  {p.badge ? ` • ${p.badge}` : ''}
                </div>
              </div>
              <div className="shrink-0 text-lg font-extrabold text-gold-200">
                {ar(Number(p.price))} {String(p.currency)} / {String(p.period_label)}
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}
      <p className="mt-4 text-sm text-gold-200/80">💡 مميزات الاشتراك والأسئلة الشائعة في صفحة الاشتراك بتتعدّل من "نصوص الصفحات" ← "الاشتراك والدفع".</p>
    </>
  )
}

export function PlanPage() {
  const { slug } = useParams()
  const nav = useNavigate()
  const q = useRow('plans', 'slug', slug)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الخطة دي مش موجودة" />
  return (
    <>
      <Crumbs items={[['الخطط والأسعار', '/plans'], [String(q.data.full_title)]]} />
      <RecordEditor key={slug} table="plans" pk="slug" row={q.data} fields={planFields} title={`${q.data.icon} ${q.data.full_title}`} sitePath="/subscribe" />
      <DeleteZone table="plans" pk="slug" id={slug!} name={String(q.data.full_title)} warning="الخطة هتختفي من صفحة الاشتراك. مينفعش تتمسح لو فيه حد مشترك فيها أو جرّب بيها." onDeleted={() => nav('/plans')} />
    </>
  )
}
