import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { nextSort, useRow, useRows } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SiteLink, SortList } from '../../components/Editor'
import { ErrorBox, Loading, PageHeader, ar } from '../../components/ui'
import { badgeFields, badgeKinds, badgeNormalize, levelFields, newLevelFields } from '../../schemas/settings'

const kindName = Object.fromEntries(badgeKinds)
const useCats = () => {
  const q = useRows('categories', { select: 'slug, title, sort' })
  return (q.data ?? []).map((c) => [String(c.slug), String(c.title)] as [string, string])
}

export default function RewardsPage() {
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') === 'levels' ? 'levels' : 'badges'
  return (
    <>
      <PageHeader title="🏅 الأوسمة والمستويات" desc="الأوسمة اللي الطفل بياخدها لما يوصل لهدف، والمستويات اللي بيترقّى فيها بالنجوم. بيظهروا في صفحة النجوم." actions={<SiteLink path="/stars" />} />
      <div role="tablist" className="mb-5 flex gap-2">
        {[
          ['badges', '🏅 الأوسمة'],
          ['levels', '📈 المستويات'],
        ].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${tab === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'badges' ? <Badges /> : <Levels />}
    </>
  )
}

function Badges() {
  const nav = useNavigate()
  const q = useRows('badges')
  const cats = useCats()
  const catName = Object.fromEntries(cats)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return (
    <>
      <div className="mb-3 flex justify-end">
        <NewButton label="وسام جديد" table="badges" fields={badgeFields(cats, true)} base={{ sort: nextSort(q.data), kind: 'stars', goal: 10 }} prepare={badgeNormalize} onCreated={(r) => nav(`/rewards/badges/${r.slug}`)} />
      </div>
      <SortList
        table="badges"
        pk="slug"
        rows={q.data!}
        render={(b) => (
          <Link to={`/rewards/badges/${b.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            <span className="text-3xl">{String(b.icon)}</span>
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">{String(b.title)}</div>
              <div className="truncate text-sm text-lilac">{String(b.description)}</div>
            </div>
            <div className="hidden shrink-0 text-sm font-bold text-gold-200 sm:block">
              {kindName[String(b.kind)]}
              {b.kind === 'category' ? ` (${catName[String(b.category_slug)] ?? b.category_slug})` : ''}: {ar(Number(b.goal))}
            </div>
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}

function Levels() {
  const nav = useNavigate()
  const q = useRows('levels', { order: 'min_stars' })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const rows = q.data!
  const maxRank = Math.max(0, ...rows.map((r) => Number(r.rank)))
  const last = rows.at(-1)
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm text-gold-200/80">💡 المستويات مترتّبة بعدد النجوم. أول مستوى لازم يبدأ من صفر.</p>
        <NewButton label="مستوى جديد" table="levels" fields={newLevelFields} base={{ rank: maxRank + 1, min_stars: Number(last?.min_stars ?? 0) + 50 }} onCreated={(r) => nav(`/rewards/levels/${r.rank}`)} />
      </div>
      {rows.length && Number(rows[0].min_stars) !== 0 ? <ErrorBox message="مفيش مستوى بيبدأ من صفر نجمة. الطفل الجديد مش هيبقى ليه مستوى." /> : null}
      <ul className="card mt-3 divide-y divide-white/5">
        {rows.map((l, i) => (
          <li key={String(l.rank)}>
            <Link to={`/rewards/levels/${l.rank}`} className="flex items-center gap-3 p-3 hover:bg-white/5">
              <span className="w-8 text-center text-lilac">{ar(i + 1)}</span>
              <span className="text-3xl">{String(l.icon)}</span>
              <span className="flex-1 font-extrabold">{String(l.title)}</span>
              <span className="text-sm font-bold text-gold-200">
                من {ar(Number(l.min_stars))} ⭐{rows[i + 1] ? ` لـ ${ar(Number(rows[i + 1].min_stars) - 1)}` : ' وأكتر'}
              </span>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export function BadgePage() {
  const { slug } = useParams()
  const nav = useNavigate()
  const q = useRow('badges', 'slug', slug)
  const cats = useCats()
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الوسام ده مش موجود" />
  return (
    <>
      <Crumbs items={[['الأوسمة والمستويات', '/rewards'], [String(q.data.title)]]} />
      <RecordEditor key={slug} table="badges" pk="slug" row={q.data} fields={badgeFields(cats)} normalize={badgeNormalize} title={`${q.data.icon} ${q.data.title}`} sitePath="/stars" />
      <DeleteZone table="badges" pk="slug" id={slug!} name={String(q.data.title)} warning="الوسام هيختفي من صفحة النجوم عند كل الأطفال." onDeleted={() => nav('/rewards')} />
    </>
  )
}

export function LevelPage() {
  const { rank } = useParams()
  const nav = useNavigate()
  const q = useRow('levels', 'rank', Number(rank))
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="المستوى ده مش موجود" />
  return (
    <>
      <Crumbs items={[['الأوسمة والمستويات', '/rewards?tab=levels'], [String(q.data.title)]]} />
      <RecordEditor key={rank} table="levels" pk="rank" row={q.data} fields={levelFields} title={`${q.data.icon} ${q.data.title}`} sitePath="/stars" />
      <DeleteZone table="levels" pk="rank" id={Number(rank)} name={String(q.data.title)} warning="الأطفال اللي في المستوى ده هيرجعوا للمستوى اللي قبله." onDeleted={() => nav('/rewards?tab=levels')} />
    </>
  )
}
