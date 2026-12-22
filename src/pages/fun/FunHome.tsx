import { Link } from 'react-router-dom'
import { useRows } from '../../lib/db'
import { SortList } from '../../components/Editor'
import { Thumb } from '../../components/form/Fields'
import { ErrorBox, Loading, PageHeader, ar } from '../../components/ui'

const count = (v: unknown) => (Array.isArray(v) ? Number((v[0] as { count?: number })?.count ?? 0) : 0)

export default function FunHome() {
  const q = useRows('fun_sections', { select: 'slug, title, subtitle, image, sort, fun_items(count), fun_categories(count)' })
  return (
    <>
      <PageHeader title="🤩 Fun" desc="أقسام صفحة Fun: الأناشيد والكرتون والألعاب. رتّبها بالأسهم، أو ادخل على قسم تعدّل محتواه." />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="fun_sections"
          pk="slug"
          rows={q.data!}
          render={(s) => (
            <Link to={`/fun/${s.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <Thumb path={s.image as string} />
              <div className="min-w-0 flex-1">
                <div className="text-lg font-extrabold">{String(s.title)}</div>
                <div className="truncate text-sm text-lilac">{String(s.subtitle)}</div>
              </div>
              <div className="hidden shrink-0 text-sm font-bold text-gold-200 sm:block">
                {ar(count(s.fun_items))} عنصر • {ar(count(s.fun_categories))} تصنيف
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}
    </>
  )
}
