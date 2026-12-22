import { useNavigate, useParams } from 'react-router-dom'
import { useRow } from '../lib/db'
import { Crumbs, DeleteZone, RecordEditor } from '../components/Editor'
import { ErrorBox, Loading } from '../components/ui'
import { lessonFields } from '../schemas/learn'

export default function LessonCardPage() {
  const { slug, id } = useParams()
  const nav = useNavigate()
  const cat = useRow('categories', 'slug', slug, 'slug, title')
  const q = useRow('lessons', 'id', id)
  if (q.isLoading || cat.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const l = q.data
  if (!l || l.category_slug !== slug) return <ErrorBox message="الكارت ده مش موجود (يمكن اتمسح)" />
  const back = `/categories/${slug}?tab=lessons`
  return (
    <>
      <Crumbs items={[['الأقسام', '/categories'], [String(cat.data?.title ?? slug), back], [String(l.title)]]} />
      <RecordEditor key={String(l.id)} table="lessons" pk="id" row={l} fields={lessonFields} title={`🎴 ${l.title}`} sitePath={`/learn/${slug}`} />
      <DeleteZone table="lessons" pk="id" id={String(l.id)} name={String(l.title)} warning="الكارت هيختفي من صفحة القسم. الدرس نفسه مش هيتمسح." onDeleted={() => nav(back)} />
    </>
  )
}
