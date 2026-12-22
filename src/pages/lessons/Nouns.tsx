import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { insertRow, updateRow, deleteRow, useRows, type Row } from '../../lib/db'
import RecordForm from '../../components/form/Fields'
import { SaveBar, useUnsavedWarning } from '../../components/Editor'
import { ErrorBox, Loading } from '../../components/ui'
import { nounFields } from '../../schemas/lessons'

// أسماء العدّ (تفاحة واحدة / تفاحتان / تفاحات) اللي بتظهر في لعبة الأرقام
export default function Nouns() {
  const q = useRows('count_nouns', { order: 'id' })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  return <Editor initial={q.data!} />
}

function Editor({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial)
  const qc = useQueryClient()
  const [draft, setDraft] = useState<Row[]>(rows)
  const [saved, setSaved] = useState(false)
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(rows), [draft, rows])
  useUnsavedWarning(dirty)
  const save = useMutation({
    mutationFn: async () => {
      if (draft.some((r) => nounFields.some((f) => !String(r[f.k] ?? '').trim()))) throw new Error('كل الخانات مطلوبة')
      const ids = new Set(draft.map((r) => r.id))
      for (const r of rows) if (!ids.has(r.id)) await deleteRow('count_nouns', 'id', r.id as number)
      for (const r of draft) {
        const old = rows.find((o) => o.id === r.id)
        if (!old) await insertRow('count_nouns', r)
        else if (JSON.stringify(old) !== JSON.stringify(r)) await updateRow('count_nouns', 'id', r.id as number, r)
      }
    },
    onSuccess: async () => {
      setRows(draft)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      await qc.invalidateQueries()
    },
  })
  const nextId = () => Math.max(0, ...draft.map((r) => Number(r.id))) + 1
  return (
    <section>
      <SaveBar title="أسماء العدّ" dirty={dirty} pending={save.isPending} saved={saved} onRevert={() => setDraft(rows)} onSave={() => save.mutate()} />
      <p className="mb-3 text-lilac">الأشياء اللي الطفل بيعدّها في ألعاب الأرقام (مشتركة لكل الأرقام).</p>
      {save.error && <ErrorBox message={save.error.message} />}
      <ul className="grid gap-3 md:grid-cols-2">
        {draft.map((r, i) => (
          <li key={String(r.id)} className="card p-4">
            <div className="mb-2 flex justify-between">
              <span className="text-2xl">{String(r.emoji)}</span>
              <button type="button" className="text-sm font-bold text-rose-300 hover:underline" onClick={() => setDraft(draft.filter((_, j) => j !== i))}>
                مسح
              </button>
            </div>
            <RecordForm fields={nounFields} value={r} onChange={(v) => setDraft(draft.map((x, j) => (j === i ? v : x)))} />
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setDraft([...draft, { id: nextId(), emoji: '', one: '', two: '', many: '' }])} className="mt-3 rounded-full border border-dashed border-gold-400/60 px-4 py-2 font-bold text-gold-200 hover:bg-gold-400/10">
        + إضافة
      </button>
    </section>
  )
}
