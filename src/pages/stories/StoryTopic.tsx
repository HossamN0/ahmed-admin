import { Link } from 'react-router-dom'
import { Crumbs, SiteLink } from '../../components/Editor'
import { Thumb } from '../../components/form/Fields'
import { Badge, ErrorBox, ar } from '../../components/ui'
import { newStoryFields } from '../../schemas/stories'
import { ChildList, Gate, useTopic } from '../lessons/shared'

export default function StoryTopic() {
  const tp = useTopic('stories')
  return (
    <Gate q={tp.q}>
      {() => {
        const t = tp.t!
        if (t.layout !== 'stories') return <ErrorBox message="الموضوع ده مش قصص" />
        const filters = (t.story_filters as { id: string; label: string }[] | null) ?? []
        return (
          <>
            <Crumbs items={[tp.crumbs[0], [tp.crumbs[1][0]]]} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-extrabold text-gold-200">{String(t.title)}</h1>
              <div className="flex items-center gap-2">
                <Link to={`/categories/${t.category_slug}/topics/${t.id}`} className="rounded-full px-3 py-1.5 text-sm font-bold text-gold-200 hover:bg-white/5">
                  ⚙️ إعدادات الموضوع
                </Link>
                <SiteLink path={tp.site} />
              </div>
            </div>
            <ChildList
              table="stories"
              topicId={tp.id}
              select="id, slug, title, subtitle, image, free, minutes, age_min, age_max, grp, sort, story_scenes(scenes)"
              newLabel="قصة جديدة"
              newFields={newStoryFields}
              base={{ grp: filters[0]?.id ?? null }}
              prepare={(r) => ({
                ...r,
                image_wide: r.image,
                age_min: 4,
                age_max: 8,
                minutes: 5,
                summary: '',
                value: '',
                question: { q: '', options: ['', '', ''], answer: 0 },
                activity: { title: 'نشاط ورقي', lines: [] },
              })}
              to={(r) => `${tp.base}/${r.id}`}
              empty="لسه مفيش قصص"
              render={(r) => {
                const n = (r.story_scenes as { scenes?: string[] } | null)?.scenes?.length ?? 0
                return (
                  <>
                    <Thumb path={r.image as string} size="h-14 w-14" />
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold">
                        {String(r.title)} {r.subtitle ? <span className="text-sm font-bold text-lilac">{String(r.subtitle)}</span> : null}
                      </div>
                      <div className="text-xs text-lilac">
                        {n ? `${ar(n)} مشهد` : '⚠️ مفيش نص لسه'} • {ar(Number(r.minutes))} دقايق • من {ar(Number(r.age_min))} لـ {ar(Number(r.age_max))} سنين
                      </div>
                    </div>
                    {r.grp ? <Badge tone="blue">{filters.find((f) => f.id === r.grp)?.label ?? String(r.grp)}</Badge> : null}
                    {r.free ? <Badge tone="green">مجانية</Badge> : <Badge tone="gold">🔒 للمشتركين</Badge>}
                  </>
                )
              }}
            />
          </>
        )
      }}
    </Gate>
  )
}
