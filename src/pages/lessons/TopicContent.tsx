import { useSearchParams } from 'react-router-dom'
import { Crumbs, SiteLink } from '../../components/Editor'
import { Thumb } from '../../components/form/Fields'
import { Badge, ErrorBox } from '../../components/ui'
import { newActivityFields, newConceptFields, newItemFields, newWordFields } from '../../schemas/lessons'
import { ChildList, Gate, useTopic } from './shared'
import Nouns from './Nouns'

type Tab = [string, string]
const tabsFor = (layout: unknown, kind: unknown): Tab[] =>
  layout === 'items'
    ? [['items', kind === 'numbers' ? 'الأرقام' : 'الحروف'], ...(kind === 'numbers' ? ([['nouns', 'أسماء العدّ']] as Tab[]) : [])]
    : layout === 'concepts'
      ? [
          ['concepts', 'كروت الشرح'],
          ['activities', 'الدروس التفاعلية'],
        ]
      : layout === 'vocab'
        ? [['words', 'الكلمات']]
        : []

const Visual = ({ r }: { r: Record<string, unknown> }) =>
  r.image ? <Thumb path={r.image as string} size="h-12 w-12" /> : <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-night-950 text-xs font-bold text-gold-200 ring-1 ring-white/10">{String(r.art ?? r.emoji ?? r.char ?? '')}</div>

export default function TopicContent() {
  const tp = useTopic()
  const [sp, setSp] = useSearchParams()
  return (
    <Gate q={tp.q}>
      {() => {
        const t = tp.t!
        const tabs = tabsFor(t.layout, t.item_kind)
        if (!tabs.length) return <ErrorBox message="الموضوع ده قصص؛ بيتعدّل من قسم القصص" />
        const tab = tabs.some(([k]) => k === sp.get('tab')) ? sp.get('tab')! : tabs[0][0]
        const groups = ((t.vocab as { groups?: { id: string; label: string }[] } | null)?.groups ?? []).map((g) => [g.id, g.label])
        return (
          <>
            <Crumbs items={[tp.crumbs[0], [tp.crumbs[1][0]]]} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-extrabold text-gold-200">{String(t.title)}</h1>
              <SiteLink path={tp.site} />
            </div>
            <div role="tablist" className="mb-5 flex flex-wrap gap-2">
              {tabs.map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${tab === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
                  {l}
                </button>
              ))}
            </div>
            {tab === 'items' && (
              <ChildList
                table="topic_items"
                topicId={tp.id}
                select="id, slug, char, name, sort"
                newLabel={t.item_kind === 'numbers' ? 'رقم جديد' : 'حرف جديد'}
                newFields={newItemFields}
                base={{ say: '', lesson_title: '', lesson_subtitle: '', featured_title: '', featured_desc: '', examples: [] }}
                prepare={(r) => ({ ...r, say: r.name, lesson_title: r.name, lesson_subtitle: '', featured_title: r.name, featured_desc: r.name })}
                to={(r) => `${tp.base}/items/${r.id}`}
                empty="لسه مفيش حاجة"
                render={(r) => (
                  <>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-2xl font-extrabold text-gold-200">{String(r.char)}</span>
                    <span className="font-extrabold">{String(r.name)}</span>
                  </>
                )}
              />
            )}
            {tab === 'nouns' && <Nouns />}
            {tab === 'concepts' && (
              <ChildList
                table="topic_concepts"
                topicId={tp.id}
                select="id, title, caption, image, art, size, sort"
                newLabel="كارت شرح جديد"
                newFields={newConceptFields}
                base={{ size: 'tile' }}
                to={(r) => `${tp.base}/concepts/${r.id}`}
                empty="لسه مفيش كروت شرح"
                hint="الكروت اللي الطفل بيدوس عليها فيسمع الشرح."
                render={(r) => (
                  <>
                    <Visual r={r} />
                    <div className="min-w-0">
                      <div className="font-extrabold">{String(r.title)}</div>
                      <div className="truncate text-xs text-lilac">{String(r.caption ?? '')}</div>
                    </div>
                  </>
                )}
              />
            )}
            {tab === 'activities' && (
              <ChildList
                table="topic_activities"
                topicId={tp.id}
                select="id, slug, title, image, art, free, sort, topic_activity_content(config)"
                newLabel="درس تفاعلي جديد"
                newFields={newActivityFields}
                to={(r) => `${tp.base}/activities/${r.id}`}
                empty="لسه مفيش دروس تفاعلية"
                hint="كل درس فيه أسئلة. ادخل على الدرس عشان تعدّل أسئلته."
                render={(r) => {
                  const cfg = (r.topic_activity_content as { config?: { questions?: unknown[]; gen?: unknown } } | null)?.config
                  return (
                    <>
                      <Visual r={r} />
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold">{String(r.title)}</div>
                        <div className="text-xs text-lilac">{cfg?.gen ? '🎲 أسئلة تلقائية' : cfg?.questions ? `${cfg.questions.length} سؤال` : '⚠️ مفيش أسئلة لسه'}</div>
                      </div>
                      {r.free ? <Badge tone="green">مجاني</Badge> : <Badge tone="gold">🔒 للمشتركين</Badge>}
                    </>
                  )
                }}
              />
            )}
            {tab === 'words' && (
              <ChildList
                table="topic_words"
                topicId={tp.id}
                select="id, slug, word, meaning, image, emoji, grp, sort"
                newLabel="كلمة جديدة"
                newFields={newWordFields}
                base={groups.length ? { grp: groups[0][0] } : {}}
                to={(r) => `${tp.base}/words/${r.id}`}
                empty="لسه مفيش كلمات"
                render={(r) => (
                  <>
                    <Visual r={r} />
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold" dir="auto">
                        {String(r.word)}
                      </div>
                      <div className="text-xs text-lilac">{String(r.meaning)}</div>
                    </div>
                    {r.grp ? <Badge tone="blue">{String(groups.find(([g]) => g === r.grp)?.[1] ?? r.grp)}</Badge> : null}
                  </>
                )}
              />
            )}
          </>
        )
      }}
    </Gate>
  )
}
