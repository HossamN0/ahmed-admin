import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { nextSort, useRow, useRows } from '../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SortList } from '../components/Editor'
import { Thumb } from '../components/form/Fields'
import { Badge, ErrorBox, Loading } from '../components/ui'
import { categoryFields, layoutName, newLessonFields, newTopicFields } from '../schemas/learn'

const tabs = [
  ['topics', 'المواضيع'],
  ['info', 'بيانات القسم'],
  ['lessons', 'كروت الدروس'],
] as const

export default function CategoryPage() {
  const { slug } = useParams()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') ?? 'topics'
  const nav = useNavigate()
  const q = useRow('categories', 'slug', slug)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const cat = q.data
  if (!cat) return <ErrorBox message="القسم ده مش موجود (يمكن اتمسح)" />
  return (
    <>
      <Crumbs items={[['الأقسام', '/categories'], [String(cat.title)]]} />
      <div className="mb-5 flex items-center gap-4">
        <Thumb path={cat.orb_image as string} size="h-16 w-16" />
        <div>
          <h1 className="text-3xl font-extrabold text-gold-200">{String(cat.title)}</h1>
          <p className="text-lilac">{String(cat.subtitle)}</p>
        </div>
      </div>
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${tab === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'info' ? (
        <>
          <RecordEditor key={String(cat.slug)} table="categories" pk="slug" row={cat} fields={categoryFields} title="بيانات القسم" sitePath={`/learn/${slug}`} />
          <DeleteZone
            table="categories"
            pk="slug"
            id={slug!}
            name={String(cat.title)}
            warning="مسح القسم هيمسح معاه كل مواضيعه وقصصه ودروسه وكروته وأوسمته. مفيش رجوع في الخطوة دي."
            onDeleted={() => nav('/categories')}
          />
        </>
      ) : tab === 'lessons' ? (
        <Lessons slug={slug!} />
      ) : (
        <Topics slug={slug!} />
      )}
    </>
  )
}

function Topics({ slug }: { slug: string }) {
  const nav = useNavigate()
  const q = useRows('topics', { eq: { category_slug: slug }, select: 'id, slug, title, image, layout, sort' })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-lilac">المواضيع بتظهر في صفحة القسم بالترتيب ده.</p>
        <NewButton
          label="موضوع جديد"
          table="topics"
          fields={newTopicFields}
          base={{ category_slug: slug, sort: nextSort(q.data) }}
          onCreated={(r) => nav(`/categories/${slug}/topics/${r.id}`)}
        />
      </div>
      <SortList
        table="topics"
        pk="id"
        rows={q.data!}
        empty="لسه مفيش مواضيع في القسم ده"
        render={(t) => (
          <Link to={`/categories/${slug}/topics/${t.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            <Thumb path={t.image as string} />
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">{String(t.title)}</div>
              <div className="text-xs text-lilac" dir="ltr">
                /{slug}/{String(t.slug)}
              </div>
            </div>
            <Badge tone="blue">{layoutName(t.layout)}</Badge>
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}

function Lessons({ slug }: { slug: string }) {
  const nav = useNavigate()
  const q = useRows('lessons', { eq: { category_slug: slug }, select: 'id, title, thumbnail, access, link, sort' })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-lilac">الكروت اللي بتظهر في "الدروس" تحت المواضيع في صفحة القسم.</p>
        <NewButton
          label="كارت درس جديد"
          table="lessons"
          fields={newLessonFields}
          base={{ category_slug: slug, sort: nextSort(q.data), meta: [] }}
          onCreated={(r) => nav(`/categories/${slug}/lessons/${r.id}`)}
        />
      </div>
      <SortList
        table="lessons"
        pk="id"
        rows={q.data!}
        empty="مفيش كروت دروس في القسم ده"
        render={(l) => (
          <Link to={`/categories/${slug}/lessons/${l.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            <Thumb path={l.thumbnail as string} size="h-12 w-20" />
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">{String(l.title)}</div>
              <div className="truncate text-xs text-lilac" dir="ltr">
                {l.link ? String(l.link) : '⚠️ مش بيفتح حاجة'}
              </div>
            </div>
            {l.access === 'locked' ? <Badge tone="gold">🔒 للمشتركين</Badge> : l.access === 'free' ? <Badge tone="green">مجاني</Badge> : null}
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}
