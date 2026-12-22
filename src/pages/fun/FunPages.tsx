import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { db, useRow, useRows, type Row } from '../../lib/db'
import { Crumbs, DeleteZone, RecordEditor, SaveBar, useUnsavedWarning } from '../../components/Editor'
import JsonForm, { type Json } from '../../components/form/JsonForm'
import { ScenesEditor } from '../../components/StoryParts'
import { ErrorBox, Loading } from '../../components/ui'
import { MediaPicker } from '../../components/MediaBrowser'
import { challengeFields, funCategoryFields, funItemFields, gameHints, gameKinds, gameLabels, gameTemplates, sectionNames } from '../../schemas/fun'

const sitePath = (section: string, slug: unknown) => (section === 'songs' ? '/fun/songs' : `/fun/${section}/${slug}`)

export function FunCategoryPage() {
  const { section, slug } = useParams()
  const nav = useNavigate()
  const q = useRows('fun_categories', { eq: { section: section!, slug: slug! }, order: null })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const c = q.data?.[0]
  if (!c) return <ErrorBox message="التصنيف ده مش موجود" />
  const back = `/fun/${section}?tab=categories`
  return (
    <>
      <Crumbs items={[['Fun', '/fun'], [sectionNames[section!]?.name ?? section!, back], [String(c.title)]]} />
      <RecordEditor key={slug} table="fun_categories" pk={['section', 'slug']} row={c} fields={funCategoryFields} title={`🏷️ ${c.title}`} sitePath={`/fun/${section}`} />
      <DeleteZone table="fun_categories" pk={['section', 'slug']} id={c} name={String(c.title)} warning="مينفعش تمسح تصنيف فيه عناصر؛ انقل العناصر لتصنيف تاني الأول." onDeleted={() => nav(back)} />
    </>
  )
}

export function ChallengePage() {
  const { id } = useParams()
  const nav = useNavigate()
  const q = useRow('game_challenges', 'id', id)
  const games = useRows('fun_items', { eq: { section: 'games' }, select: 'id, title, sort' })
  if (q.isLoading || games.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="التحدي ده مش موجود" />
  const back = '/fun/games?tab=challenges'
  return (
    <>
      <Crumbs items={[['Fun', '/fun'], ['الألعاب', back], [String(q.data.title)]]} />
      <RecordEditor key={id} table="game_challenges" pk="id" row={q.data} fields={challengeFields((games.data ?? []).map((g) => [String(g.id), String(g.title)]))} title={`🎯 ${q.data.title}`} sitePath="/fun/games" />
      <DeleteZone table="game_challenges" pk="id" id={id!} name={String(q.data.title)} warning="التحدي هيختفي من صفحة الألعاب." onDeleted={() => nav(back)} />
    </>
  )
}

export function FunItemPage() {
  const { section, id } = useParams()
  const nav = useNavigate()
  const q = useRow('fun_items', 'id', id)
  const cats = useRows('fun_categories', { eq: { section: section! }, select: 'slug, title, sort' })
  if (q.isLoading || cats.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const it = q.data
  if (!it || it.section !== section) return <ErrorBox message="العنصر ده مش موجود" />
  const back = `/fun/${section}`
  const opts = (cats.data ?? []).map((c) => [String(c.slug), String(c.title)] as [string, string])
  return (
    <>
      <Crumbs items={[['Fun', '/fun'], [sectionNames[section!]?.name ?? section!, back], [String(it.title)]]} />
      <RecordEditor key={id} table="fun_items" pk="id" row={it} fields={funItemFields(opts, section!)} title={`✏️ ${it.title}`} sitePath={sitePath(section!, it.slug)} />
      <div className="mt-6">
        {section === 'songs' && <SongMedia id={id!} />}
        {section === 'cartoons' && <Episodes id={id!} />}
        {section === 'games' && <Game id={id!} />}
      </div>
      <DeleteZone table="fun_items" pk="id" id={id!} name={String(it.title)} warning="هيتمسح من الموقع بكل محتواه (الحلقات، الكلمات، إعدادات اللعبة، التحديات المربوطة بيه)." onDeleted={() => nav(back)} />
    </>
  )
}

// غلاف لمحرّرات المحتوى: شريط حفظ (مش ثابت) + الحفظ + الأخطاء
function ContentBox<T>({ title, initial, check, save, children }: { title: string; initial: T; check?: (v: T) => string[]; save: (v: T, old: T) => Promise<void>; children: (v: T, set: (v: T) => void) => ReactNode }) {
  const qc = useQueryClient()
  const [base, setBase] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState(false)
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(base), [draft, base])
  useUnsavedWarning(dirty)
  const m = useMutation({
    mutationFn: async () => {
      const errs = check?.(draft) ?? []
      if (errs.length) throw new Error(errs.join(' • '))
      await save(draft, base)
    },
    onSuccess: async () => {
      setBase(draft)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      await qc.invalidateQueries()
    },
  })
  return (
    <section>
      <SaveBar sticky={false} title={title} dirty={dirty} pending={m.isPending} saved={saved} onRevert={() => setDraft(base)} onSave={() => m.mutate()} />
      {m.error && (
        <div className="mb-4">
          <ErrorBox message={m.error.message} />
        </div>
      )}
      {children(draft, setDraft)}
    </section>
  )
}

const upsert = async (table: string, row: Row) => {
  const { error } = await db.from(table).upsert(row)
  if (error) throw new Error(error.message)
}

type Media = { path: string; lyrics: { t: number; line: string }[] }
function SongMedia({ id }: { id: string }) {
  const q = useRow('fun_media', 'item_id', id)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const init: Media = { path: String(q.data?.path ?? ''), lyrics: (q.data?.lyrics as Media['lyrics']) ?? [] }
  return (
    <ContentBox
      title="🎧 ملف الصوت والكلمات"
      initial={init}
      check={(v) => [...(v.path.trim() ? [] : ['اسم ملف الصوت فاضي']), ...(v.lyrics.some((l) => !l.line.trim()) ? ['فيه سطر كلمات فاضي'] : [])]}
      save={(v) => upsert('fun_media', { item_id: id, path: v.path.trim(), lyrics: [...v.lyrics].sort((a, b) => a.t - b.t) })}
    >
      {(v, set) => (
        <div className="card space-y-4 p-5">
          <div>
            <label htmlFor="song-path" className="mb-1 block text-sm font-bold text-lilac">
              اسم ملف الصوت (في مخزن الأناشيد)
            </label>
            <SongPath value={v.path} onChange={(p) => set({ ...v, path: p })} />
            <p className="mt-1 text-xs text-gold-200/80">💡 الملف بيتسمع للمشتركين بس (إلا لو الأنشودة مجانية).</p>
          </div>
          <JsonForm value={v.lyrics as unknown as Json} onChange={(l) => set({ ...v, lyrics: l as unknown as Media['lyrics'] })} labels={{ '': 'الكلمات', t: 'بيظهر عند الثانية', line: 'السطر' }} />
          {!v.lyrics.length && (
            <button type="button" onClick={() => set({ ...v, lyrics: [{ t: 0, line: '' }] })} className="rounded-full border border-dashed border-gold-400/60 px-4 py-2 font-bold text-gold-200">
              + أول سطر كلمات
            </button>
          )}
        </div>
      )}
    </ContentBox>
  )
}

type Ep = { title: string; scenes: string[] }
function Episodes({ id }: { id: string }) {
  const eps = useRows('fun_episodes', { eq: { item_id: id }, order: 'number' })
  const sc = useRows('fun_episode_scenes', { eq: { item_id: id }, order: 'number' })
  if (eps.isLoading || sc.isLoading) return <Loading />
  if (eps.error || sc.error) return <ErrorBox message={(eps.error ?? sc.error)!.message} />
  const init: Ep[] = eps.data!.map((e) => ({ title: String(e.title), scenes: (sc.data!.find((s) => s.number === e.number)?.scenes as string[]) ?? [] }))
  return (
    <ContentBox
      title="📺 الحلقات"
      initial={init}
      check={(v) => v.flatMap((e, i) => [...(e.title.trim() ? [] : [`حلقة ${i + 1}: العنوان فاضي`]), ...(e.scenes.length ? [] : [`حلقة ${i + 1}: مفيش مشاهد`]), ...(e.scenes.some((s) => !s.trim()) ? [`حلقة ${i + 1}: فيه مشهد فاضي`] : [])])}
      save={async (v, old) => {
        // الحلقات بتتحفظ بالترتيب (١، ٢، ٣...) واللي زيادة عن العدد الجديد بيتمسح
        for (const [i, e] of v.entries()) {
          await upsert('fun_episodes', { item_id: id, number: i + 1, title: e.title })
          await upsert('fun_episode_scenes', { item_id: id, number: i + 1, scenes: e.scenes })
        }
        if (old.length > v.length) {
          const { error } = await db.from('fun_episodes').delete().eq('item_id', id).gt('number', v.length)
          if (error) throw new Error(error.message)
        }
      }}
    >
      {(v, set) => <EpisodeList v={v} set={set} />}
    </ContentBox>
  )
}

function EpisodeList({ v, set }: { v: Ep[]; set: (v: Ep[]) => void }) {
  // الحلقات المفتوحة (الجديدة بتتفتح لوحدها)
  const [open, setOpen] = useState<Set<number>>(() => new Set(v.length <= 2 ? v.map((_, i) => i) : []))
  const toggle = (i: number, o: boolean) => setOpen((s) => (o === s.has(i) ? s : new Set(o ? [...s, i] : [...s].filter((x) => x !== i))))
  return (
    <div className="space-y-4">
      {v.map((e, i) => (
        <details key={i} open={open.has(i)} onToggle={(x) => toggle(i, (x.currentTarget as HTMLDetailsElement).open)} className="card p-4">
          <summary className="cursor-pointer text-lg font-extrabold text-gold-200">
            حلقة {i + 1}: {e.title || '(من غير عنوان)'} <span className="text-sm text-lilac">• {e.scenes.length} مشهد</span>
          </summary>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1">
                <span className="mb-1 block text-sm font-bold text-lilac">عنوان الحلقة</span>
                <input className="input" value={e.title} aria-label={`عنوان حلقة ${i + 1}`} onChange={(x) => set(v.map((y, j) => (j === i ? { ...y, title: x.target.value } : y)))} />
              </label>
              <button type="button" disabled={i === 0} onClick={() => set(v.map((y, j) => (j === i ? v[i - 1] : j === i - 1 ? v[i] : y)))} className="rounded-full bg-white/5 px-3 py-2 font-bold disabled:opacity-30" aria-label={`حلقة ${i + 1} لفوق`}>
                ▲
              </button>
              <button
                type="button"
                onClick={() => {
                  set(v.filter((_, j) => j !== i))
                  setOpen(new Set([...open].filter((x) => x !== i).map((x) => (x > i ? x - 1 : x))))
                }}
                className="rounded-full bg-rose-500/20 px-3 py-2 font-bold text-rose-200"
                aria-label={`مسح حلقة ${i + 1}`}
              >
                مسح الحلقة
              </button>
            </div>
            <ScenesEditor value={e.scenes} onChange={(s) => set(v.map((y, j) => (j === i ? { ...y, scenes: s } : y)))} />
          </div>
        </details>
      ))}
      <button
        type="button"
        onClick={() => {
          set([...v, { title: '', scenes: [''] }])
          setOpen(new Set([...open, v.length]))
        }}
        className="rounded-full border border-dashed border-gold-400/60 px-4 py-2 font-bold text-gold-200 hover:bg-gold-400/10"
      >
        + حلقة جديدة
      </button>
    </div>
  )
}

type GameCfg = { kind: string; config: Json }
function Game({ id }: { id: string }) {
  const q = useRow('fun_games', 'item_id', id)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const init: GameCfg = q.data ? { kind: String(q.data.kind), config: q.data.config as Json } : { kind: '', config: {} }
  return (
    <ContentBox title="🎮 إعدادات اللعبة" initial={init} check={(v) => (v.kind ? [] : ['اختار نوع اللعبة'])} save={(v) => upsert('fun_games', { item_id: id, kind: v.kind, config: v.config })}>
      {(v, set) => (
        <div className="card space-y-4 p-5">
          <div>
            <label htmlFor="game-kind" className="mb-1 block text-sm font-bold text-lilac">
              نوع اللعبة
            </label>
            <select
              id="game-kind"
              className="input"
              value={v.kind}
              onChange={(e) => {
                const k = e.target.value
                if (v.kind && !confirm('تغيير النوع هيرجّع الإعدادات للبداية. متأكد؟')) return
                set({ kind: k, config: structuredClone(gameTemplates[k] ?? {}) as Json })
              }}
            >
              {!v.kind && <option value="">— اختار —</option>}
              {gameKinds.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            {gameHints[v.kind] && <p className="mt-1 text-xs text-gold-200/80">💡 {gameHints[v.kind]}</p>}
          </div>
          {v.kind && <JsonForm value={v.config} onChange={(c) => set({ ...v, config: c })} labels={gameLabels} />}
        </div>
      )}
    </ContentBox>
  )
}

function SongPath({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex items-center gap-2">
      <input id="song-path" dir="ltr" className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="my-song.mp3" />
      <button type="button" onClick={() => setOpen(true)} className="shrink-0 rounded-full border border-gold-400/60 px-3 py-2 text-sm font-bold text-gold-200 hover:bg-gold-400/10">
        🎵 اختار / ارفع
      </button>
      {open && <MediaPicker bucket="songs" current={value} onPick={onChange} onClose={() => setOpen(false)} />}
    </div>
  )
}
