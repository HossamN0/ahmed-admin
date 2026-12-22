import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { db, updateRow, useRow, type Row } from '../../lib/db'
import RecordForm from '../../components/form/Fields'
import QuestionsEditor, { problems, type Config } from '../../components/QuestionsEditor'
import { SaveBar, SiteLink, useUnsavedWarning } from '../../components/Editor'
import { ErrorBox, Loading } from '../../components/ui'
import { activityFields, conceptFields, itemFields, wordFields } from '../../schemas/lessons'
import { ChildPage } from './shared'

const visualOk = (r: Row) => (r.image || r.art ? null : 'لازم صورة أو رسم بالكلام')

export const ItemPage = () => <ChildPage table="topic_items" tab="items" fields={itemFields} name={(r) => `${r.char} • ${r.name}`} sitePath={(r, s) => `${s}/${r.slug}`} warning="الحرف/الرقم هيتمسح من الموقع، ومعاه تقدّم الأطفال فيه. مفيش رجوع." />

export const ConceptPage = () => <ChildPage table="topic_concepts" tab="concepts" fields={conceptFields} name={(r) => String(r.title)} />

export const WordPage = () => (
  <ChildPage
    table="topic_words"
    tab="words"
    name={(r) => String(r.word)}
    fields={(t) => {
      const v = t.vocab as { groups?: { id: string; label: string }[]; mode?: string } | null
      return wordFields((v?.groups ?? []).map((g) => [g.id, g.label]), v?.mode === 'dialog')
    }}
  />
)

export const ActivityPage = () => (
  <ChildPage table="topic_activities" tab="activities" name={(r) => String(r.title)} warning="الدرس وأسئلته هيتمسحوا من الموقع. مفيش رجوع.">
    {(r, site) => <ActivityEditor row={r} site={`${site}/${r.slug}`} />}
  </ChildPage>
)

// بيانات الدرس + أسئلته في حفظ واحد
function ActivityEditor({ row, site }: { row: Row; site: string }) {
  const c = useRow('topic_activity_content', 'activity_id', row.id as number)
  if (c.isLoading) return <Loading />
  if (c.error) return <ErrorBox message={c.error.message} onRetry={() => c.refetch()} />
  const cfg = (c.data?.config as Config | undefined) ?? { questions: [] }
  return <ActivityForm key={String(row.id)} row={row} cfg={cfg} isNew={!c.data} site={site} />
}

function ActivityForm(props: { row: Row; cfg: Config; isNew: boolean; site: string }) {
  // الأساس اللي بنقارن بيه؛ بيتحدّث بعد الحفظ من غير ما النموذج يتبني من الأول
  const [base, setBase] = useState(props)
  const { row, cfg, isNew, site } = base
  const qc = useQueryClient()
  const [draft, setDraft] = useState(row)
  const [qs, setQs] = useState<Config>(cfg)
  const [saved, setSaved] = useState(false)
  const rowDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(row), [draft, row])
  const qsDirty = useMemo(() => isNew || JSON.stringify(qs) !== JSON.stringify(cfg), [qs, cfg, isNew])
  const dirty = rowDirty || qsDirty
  useUnsavedWarning(dirty)
  const save = useMutation({
    mutationFn: async () => {
      const errs = [...(draft.title ? [] : ['اسم الدرس فاضي']), ...[visualOk(draft)].filter(Boolean), ...problems(qs)] as string[]
      if (errs.length) throw new Error(errs.join(' • '))
      if (rowDirty) await updateRow('topic_activities', 'id', row.id as number, { title: draft.title, free: draft.free, image: draft.image, art: draft.art })
      if (qsDirty) {
        const { error } = await db.from('topic_activity_content').upsert({ activity_id: row.id, config: qs })
        if (error) throw new Error(error.message)
      }
    },
    onSuccess: async () => {
      setBase({ ...base, row: draft, cfg: qs, isNew: false })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      await qc.invalidateQueries()
    },
  })
  const n = 'gen' in qs ? null : qs.questions.length
  return (
    <section className="min-w-0">
      <SaveBar
        title={`✏️ ${row.title}`}
        dirty={dirty}
        pending={save.isPending}
        saved={saved}
        onRevert={() => {
          setDraft(row)
          setQs(cfg)
        }}
        onSave={() => save.mutate()}
        extra={<SiteLink path={site} />}
      />
      {save.error && (
        <div className="mb-4">
          <ErrorBox message={save.error.message} />
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[22rem_1fr]">
        <div className="card h-fit p-5">
          <h3 className="mb-3 font-extrabold text-gold-200">بيانات الدرس</h3>
          <RecordForm fields={activityFields} value={draft} onChange={setDraft} />
        </div>
        <div>
          <h3 className="mb-3 text-lg font-extrabold text-gold-200">الأسئلة {n !== null && `(${n})`}</h3>
          <QuestionsEditor value={qs} onChange={setQs} />
        </div>
      </div>
    </section>
  )
}
