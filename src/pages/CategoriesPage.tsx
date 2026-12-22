import { Link, useNavigate } from 'react-router-dom'
import { useRows, nextSort } from '../lib/db'
import { NewButton, SortList } from '../components/Editor'
import { Thumb } from '../components/form/Fields'
import { ErrorBox, Loading, PageHeader, ar } from '../components/ui'
import { newCategoryFields } from '../schemas/learn'

const count = (v: unknown) => (Array.isArray(v) ? Number((v[0] as { count?: number })?.count ?? 0) : 0)

export default function CategoriesPage() {
  const nav = useNavigate()
  const q = useRows('categories', { select: 'slug, title, subtitle, orb_image, sort, topics(count), lessons(count)' })
  return (
    <>
      <PageHeader
        title="🗂️ الأقسام والمواضيع"
        desc="أقسام صفحة Learn (عربي، رياضيات...). رتّبها بالأسهم، أو ادخل على قسم تعدّل بياناته ومواضيعه."
        actions={
          <NewButton
            label="قسم جديد"
            table="categories"
            fields={newCategoryFields}
            base={{ sort: nextSort(q.data) }}
            prepare={(r) => ({ ...r, short_title: r.title })}
            onCreated={(r) => nav(`/categories/${r.slug}`)}
          />
        }
      />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="categories"
          pk="slug"
          rows={q.data!}
          render={(c) => (
            <Link to={`/categories/${c.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <Thumb path={c.orb_image as string} />
              <div className="min-w-0 flex-1">
                <div className="text-lg font-extrabold">{String(c.title)}</div>
                <div className="truncate text-sm text-lilac">{String(c.subtitle)}</div>
              </div>
              <div className="hidden shrink-0 text-sm font-bold text-gold-200 sm:block">
                {ar(count(c.topics))} موضوع • {ar(count(c.lessons))} كارت درس
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}
    </>
  )
}
