import { Link } from 'react-router-dom'
import { useRows } from '../../lib/db'
import { Thumb } from '../../components/form/Fields'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'
import { layoutName } from '../../schemas/learn'

const count = (v: unknown) => (Array.isArray(v) ? Number((v[0] as { count?: number })?.count ?? 0) : 0)

// كل المواضيع مقسّمة حسب القسم، وجنب كل موضوع عدد اللي جوّاه
export default function LessonsHome({ stories: storiesOnly = false }: { stories?: boolean }) {
  const q = useRows('categories', {
    select: 'slug, title, sort, topics(id, title, image, layout, sort, topic_items(count), topic_concepts(count), topic_activities(count), topic_words(count), stories(count))',
  })
  return (
    <>
      {storiesOnly ? (
        <PageHeader title="📖 القصص" desc="اختار موضوع قصص عشان تضيف قصة أو تعدّل نصها وسؤالها ونشاطها." />
      ) : (
        <PageHeader title="🧩 الدروس والأسئلة" desc="اختار موضوع عشان تعدّل اللي جوّاه: الحروف والأرقام، كروت الشرح، الدروس التفاعلية وأسئلتها، والكلمات." />
      )}
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <div className="space-y-6">
          {q.data!.map((c) => {
            const topics = ((c.topics as Record<string, unknown>[]) ?? []).filter((t) => (t.layout === 'stories') === storiesOnly).sort((a, b) => Number(a.sort) - Number(b.sort))
            if (!topics.length) return null
            return (
              <section key={String(c.slug)}>
                <h2 className="mb-2 text-xl font-extrabold text-gold-200">{String(c.title)}</h2>
                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {topics.map((t) => {
                    const inside =
                      t.layout === 'items'
                        ? `${ar(count(t.topic_items))} حرف/رقم`
                        : t.layout === 'concepts'
                          ? `${ar(count(t.topic_concepts))} كارت • ${ar(count(t.topic_activities))} درس`
                          : t.layout === 'vocab'
                            ? `${ar(count(t.topic_words))} كلمة`
                            : `${ar(count(t.stories))} قصة`
                    const body = (
                      <>
                        <Thumb path={t.image as string} size="h-12 w-12" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-extrabold">{String(t.title)}</div>
                          <div className="text-xs text-lilac">{inside}</div>
                        </div>
                        {!storiesOnly && <Badge tone="blue">{layoutName(t.layout)}</Badge>}
                      </>
                    )
                    return (
                      <li key={String(t.id)}>
                        <Link to={`/${storiesOnly ? 'stories' : 'lessons'}/${t.id}`} className="card flex items-center gap-3 p-2 transition hover:-translate-y-0.5 hover:ring-1 hover:ring-gold-400/50">
                          {body}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}
