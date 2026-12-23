import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { db, insertRow, nextSort, updateRow, useRow, useRows } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SaveBar, SiteLink, SortList } from '../../components/Editor'
import JsonForm, { type Json } from '../../components/form/JsonForm'
import { MediaPicker } from '../../components/MediaBrowser'
import { mediaUrl } from '../../lib/supabase'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'
import { newWorksheetFields, worksheetFields, wsCategories, wsHints, wsKinds, wsLabels, wsTemplates } from '../../schemas/worksheets'

const kindName = Object.fromEntries(wsKinds)
const catName = Object.fromEntries(wsCategories)

export default function WorksheetsPage() {
  const nav = useNavigate()
  const q = useRows('worksheets')
  const [cat, setCat] = useState('all')
  const rows = (q.data ?? []).filter((r) => cat === 'all' || r.category === cat)
  return (
    <>
      <PageHeader
        title="🖨️ أوراق العمل"
        desc="الأوراق اللي ولي الأمر والمعلّمة بيطبعوها. رتّبها بالأسهم، وادخل على أي ورقة تعدّل محتواها."
        actions={
          <>
            <SiteLink path="/worksheets" />
            <NewButton
              label="ورقة جديدة"
              table="worksheets"
              fields={newWorksheetFields}
              base={{ sort: nextSort(q.data), color: '#FFC928', age_min: 3, age_max: 8, free: false, emoji: '📝' }}
              onCreated={(r) => nav(`/worksheets/${r.id}`)}
            />
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="القسم">
        {[['all', 'الكل'], ...wsCategories].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={cat === k} onClick={() => setCat(k)} className={`rounded-full px-4 py-1.5 text-sm font-bold ${cat === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l} <span className="opacity-70">({ar((q.data ?? []).filter((r) => k === 'all' || r.category === k).length)})</span>
          </button>
        ))}
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <SortList
          table="worksheets"
          pk="id"
          rows={rows}
          empty="مفيش أوراق هنا"
          render={(w) => (
            <Link to={`/worksheets/${w.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl font-extrabold text-night-950" style={{ background: String(w.color) }}>
                {String(w.emoji)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold">
                  {String(w.title)} {w.free ? <Badge tone="green">مجانية</Badge> : <Badge>للمشتركين</Badge>}
                </div>
                <div className="text-sm text-lilac">
                  {kindName[String(w.kind)]} • {catName[String(w.category)] ?? String(w.category)} • {ar(Number(w.age_min))}-{ar(Number(w.age_max))} سنين
                </div>
              </div>
              <span aria-hidden className="text-xl text-lilac">‹</span>
            </Link>
          )}
        />
      )}
    </>
  )
}

export function WorksheetPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const q = useRow('worksheets', 'id', id)
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="الورقة دي مش موجودة" />
  const w = q.data
  return (
    <>
      <Crumbs items={[['أوراق العمل', '/worksheets'], [String(w.title)]]} />
      <RecordEditor key={id} table="worksheets" pk="id" row={w} fields={worksheetFields} title={`${w.emoji} ${w.title}`} sitePath={`/worksheets/${w.slug}`} />
      <ContentEditor key={`${id}-${w.kind}`} id={id!} kind={String(w.kind)} />
      <DeleteZone table="worksheets" pk="id" id={id!} name={String(w.title)} warning="الورقة ومحتواها هيتمسحوا من الموقع." onDeleted={() => nav('/worksheets')} />
    </>
  )
}

function ContentEditor({ id, kind }: { id: string; kind: string }) {
  const q = useQuery({
    queryKey: ['worksheet_content', 'one', id],
    queryFn: async () => {
      const { data, error } = await db.from('worksheet_content').select('data').eq('worksheet_id', id).maybeSingle()
      if (error) throw new Error(error.message)
      return (data as { data: Json } | null)?.data ?? null
    },
  })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return <ContentForm key={JSON.stringify(q.data)} id={id} kind={kind} saved={q.data ?? null} />
}

function ContentForm({ id, kind, saved }: { id: string; kind: string; saved: Json | null }) {
  const qc = useQueryClient()
  const base: Json = saved ?? wsTemplates[kind] ?? {}
  const [draft, setDraft] = useState<Json>(base)
  const [pick, setPick] = useState(false)
  const [done, setDone] = useState(false)
  const dirty = saved === null || JSON.stringify(draft) !== JSON.stringify(saved)
  const save = useMutation({
    mutationFn: async () => {
      if (saved === null) await insertRow('worksheet_content', { worksheet_id: id, data: draft })
      else await updateRow('worksheet_content', 'worksheet_id', id, { data: draft })
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['worksheet_content'] })
      setDone(true)
      setTimeout(() => setDone(false), 2500)
    },
  })
  const img = kind === 'image' ? String((draft as { image?: string }).image ?? '') : ''
  return (
    <section className="mt-6">
      <SaveBar
        title={`📄 محتوى الورقة ${saved === null ? '(لسه ماتحفظش)' : ''}`}
        dirty={dirty}
        pending={save.isPending}
        saved={done}
        onRevert={() => setDraft(base)}
        onSave={() => save.mutate()}
        sticky={false}
        extra={
          <button type="button" onClick={() => setDraft(wsTemplates[kind] ?? {})} className="rounded-full border border-white/20 px-3 py-1 text-sm font-bold">
            ابدأ من الأول
          </button>
        }
      />
      {save.error && <ErrorBox message={save.error.message} />}
      <div className="card space-y-3 p-5">
        {wsHints[kind] && <p className="rounded-xl bg-gold-400/10 p-3 text-sm text-gold-200">💡 {wsHints[kind]}</p>}
        {kind === 'image' ? (
          <div className="flex flex-wrap items-center gap-4">
            {img ? <img src={mediaUrl(img)} alt="" className="h-48 rounded-xl bg-white object-contain" /> : <span className="text-lilac">لسه مفيش صورة</span>}
            <button type="button" onClick={() => setPick(true)} className="btn-gold rounded-full px-5 py-2 font-bold">
              اختار صورة الورقة
            </button>
            {pick && <MediaPicker bucket="media" current={img} onPick={(p) => (setDraft({ image: p }), setPick(false))} onClose={() => setPick(false)} />}
          </div>
        ) : (
          <JsonForm value={draft} onChange={setDraft} labels={wsLabels} />
        )}
      </div>
    </section>
  )
}
