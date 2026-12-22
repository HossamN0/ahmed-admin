import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { nextSort, useRow, useRows, type Row } from '../../lib/db'
import { Crumbs, NewButton, RecordEditor, SiteLink, SortList } from '../../components/Editor'
import { Thumb } from '../../components/form/Fields'
import { Badge, ErrorBox, Loading, ar } from '../../components/ui'
import { funSectionFields, newFunCategoryFields, newFunItemFields, sectionNames, weekdays } from '../../schemas/fun'

export default function FunSection() {
  const { section } = useParams()
  const [sp, setSp] = useSearchParams()
  const q = useRow('fun_sections', 'slug', section)
  const meta = sectionNames[section!] ?? { name: section, icon: '✨', item: 'عنصر' }
  const tabs: [string, string][] = [['items', `${meta.name}`], ['categories', 'التصنيفات'], ...(section === 'games' ? ([['challenges', 'تحدي اليوم']] as [string, string][]) : []), ['info', 'بيانات القسم']]
  const tab = tabs.some(([k]) => k === sp.get('tab')) ? sp.get('tab')! : 'items'
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="القسم ده مش موجود" />
  return (
    <>
      <Crumbs items={[['Fun', '/fun'], [String(q.data.title)]]} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-gold-200">
          {meta.icon} {String(q.data.title)}
        </h1>
        <SiteLink path={`/fun/${section}`} />
      </div>
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setSp({ tab: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${tab === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'info' && <RecordEditor key={section} table="fun_sections" pk="slug" row={q.data} fields={funSectionFields} title="بيانات القسم" sitePath="/fun" />}
      {tab === 'items' && <Items section={section!} item={meta.item} />}
      {tab === 'categories' && <Categories section={section!} />}
      {tab === 'challenges' && <Challenges />}
    </>
  )
}

function useCats(section: string) {
  return useRows('fun_categories', { eq: { section }, select: 'section, slug, title, image, icon, sort' })
}

function Items({ section, item }: { section: string; item: string }) {
  const nav = useNavigate()
  const cats = useCats(section)
  const extra = section === 'songs' ? ', fun_media(path)' : section === 'cartoons' ? ', fun_episodes(count)' : section === 'games' ? ', fun_games(kind)' : ''
  const q = useRows('fun_items', { eq: { section }, select: `id, slug, title, image, category, free, featured, sort, seconds${extra}` })
  if (q.isLoading || cats.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const catOpts = (cats.data ?? []).map((c) => [String(c.slug), String(c.title)] as [string, string])
  const info = (r: Row) => {
    if (section === 'songs') return r.fun_media ? '🎧 فيه ملف صوت' : '⚠️ مفيش ملف صوت'
    if (section === 'cartoons') {
      const n = Number(((r.fun_episodes as { count?: number }[]) ?? [])[0]?.count ?? 0)
      return n ? `${ar(n)} حلقة` : '⚠️ مفيش حلقات'
    }
    if (section === 'games') return r.fun_games ? `لعبة ${(r.fun_games as { kind: string }).kind}` : '⚠️ اللعبة مش متظبطة'
    return ''
  }
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lilac">بتظهر في الموقع بالترتيب ده.</p>
        {catOpts.length ? (
          <NewButton
            label={`${item} جديدة`}
            table="fun_items"
            fields={newFunItemFields(catOpts)}
            base={{ section, sort: nextSort(q.data) }}
            prepare={(r) => ({ ...r, seconds: 60, age_min: 3, age_max: 8, free: false })}
            onCreated={(r) => nav(`/fun/${section}/items/${r.id}`)}
          />
        ) : (
          <span className="text-sm text-gold-200">أضف تصنيف الأول</span>
        )}
      </div>
      <SortList
        table="fun_items"
        pk="id"
        rows={q.data!}
        empty="لسه مفيش حاجة هنا"
        render={(r) => (
          <Link to={`/fun/${section}/items/${r.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            <Thumb path={r.image as string} />
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">
                {r.featured ? '⭐ ' : ''}
                {String(r.title)}
              </div>
              <div className="text-xs text-lilac">
                {catOpts.find(([c]) => c === r.category)?.[1] ?? String(r.category)} • {info(r)}
              </div>
            </div>
            {r.free ? <Badge tone="green">مجاني</Badge> : <Badge tone="gold">🔒 للمشتركين</Badge>}
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}

function Categories({ section }: { section: string }) {
  const nav = useNavigate()
  const q = useCats(section)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lilac">أزرار التصفية اللي فوق القايمة في الموقع.</p>
        <NewButton label="تصنيف جديد" table="fun_categories" fields={newFunCategoryFields} base={{ section, sort: nextSort(q.data) }} onCreated={(r) => nav(`/fun/${section}/categories/${r.slug}`)} />
      </div>
      <SortList
        table="fun_categories"
        pk={['section', 'slug']}
        rows={q.data!}
        render={(c) => (
          <Link to={`/fun/${section}/categories/${c.slug}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            {c.image ? <Thumb path={c.image as string} size="h-12 w-12" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-night-950 text-2xl">{String(c.icon ?? '🏷️')}</span>}
            <span className="flex-1 font-extrabold">{String(c.title)}</span>
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}

function Challenges() {
  const nav = useNavigate()
  const q = useRows('game_challenges', { select: 'id, weekday, title, body, goal, reward, item_id, fun_items(title)', order: 'weekday' })
  const games = useRows('fun_items', { eq: { section: 'games' }, select: 'id, title, sort' })
  if (q.isLoading || games.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const opts = (games.data ?? []).map((g) => [String(g.id), String(g.title)] as [string, string])
  const day = (w: unknown) => (w == null ? 'أي يوم (افتراضي)' : (weekdays.find(([d]) => d === String(w))?.[1] ?? String(w)))
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lilac">تحدي بيظهر في صفحة الألعاب حسب اليوم. اليوم اللي ملوش تحدي بياخد التحدي الافتراضي.</p>
        <NewButton
          label="تحدي جديد"
          table="game_challenges"
          fields={[
            { k: 'weekday', label: 'اليوم', type: 'select', numeric: true, options: weekdays },
            { k: 'item_id', label: 'اللعبة', type: 'select', required: true, options: opts },
            { k: 'body', label: 'الوصف', type: 'text', required: true },
          ]}
          base={{ title: 'تحدي اليوم', goal: 3, reward: '🎁' }}
          onCreated={(r) => nav(`/fun/games/challenges/${r.id}`)}
        />
      </div>
      <ul className="space-y-2">
        {q.data!.map((c) => (
          <li key={String(c.id)}>
            <Link to={`/fun/games/challenges/${c.id}`} className="card flex items-center gap-3 p-3 hover:ring-1 hover:ring-gold-400/50">
              <span className="text-2xl">{String(c.reward)}</span>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold">{day(c.weekday)}</div>
                <div className="truncate text-sm text-lilac">
                  {String(c.body)} • {String((c.fun_items as { title?: string } | null)?.title ?? '')}
                </div>
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
