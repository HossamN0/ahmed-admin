import { Link, useNavigate, useParams } from 'react-router-dom'
import { useRow } from '../lib/db'
import { Crumbs, DeleteZone, RecordEditor } from '../components/Editor'
import { ErrorBox, Loading } from '../components/ui'
import { layoutName, topicFields } from '../schemas/learn'

export default function TopicPage() {
  const { slug, id } = useParams()
  const nav = useNavigate()
  const cat = useRow('categories', 'slug', slug, 'slug, title')
  const q = useRow('topics', 'id', Number(id))
  if (q.isLoading || cat.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const t = q.data
  if (!t || t.category_slug !== slug) return <ErrorBox message="الموضوع ده مش موجود (يمكن اتمسح)" />
  const back = `/categories/${slug}?tab=topics`
  return (
    <>
      <Crumbs items={[['الأقسام', '/categories'], [String(cat.data?.title ?? slug), back], [String(t.title)]]} />
      <RecordEditor key={String(t.id)} table="topics" pk="id" row={t} fields={topicFields} title={`✏️ ${t.title}`} sitePath={`/learn/${slug}/${t.slug}`} />
      <p className="mt-4 rounded-2xl bg-sky-500/10 p-4 text-sm text-sky-100 ring-1 ring-sky-400/30">
        ℹ️ ده بيانات الموضوع بس. المحتوى اللي جوّاه ({layoutName(t.layout)}){' '}
        {t.layout === 'stories' ? (
          'بيتعدّل من قسم "القصص".'
        ) : (
          <Link to={`/lessons/${t.id}`} className="font-bold text-gold-200 underline">
            عدّله من هنا ←
          </Link>
        )}
      </p>
      <DeleteZone table="topics" pk="id" id={t.id as number} name={String(t.title)} warning="مسح الموضوع هيمسح كل اللي جوّاه (حروف، قصص، أسئلة، كلمات). مفيش رجوع." onDeleted={() => nav(back)} />
    </>
  )
}
