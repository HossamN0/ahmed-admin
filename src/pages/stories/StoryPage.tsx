import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { db, updateRow, useRow, type Row } from '../../lib/db'
import RecordForm from '../../components/form/Fields'
import { Crumbs, DeleteZone, SaveBar, SiteLink, useUnsavedWarning } from '../../components/Editor'
import { ActivityBox, QuestionBox, ScenesEditor, storyProblems, type StoryActivity, type StoryQuestion } from '../../components/StoryParts'
import { ErrorBox, Loading } from '../../components/ui'
import { storyFields } from '../../schemas/stories'
import { Gate, useTopic } from '../lessons/shared'

export default function StoryPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const tp = useTopic('stories')
  const q = useRow('stories', 'id', Number(id))
  const sc = useRow('story_scenes', 'story_id', Number(id))
  return (
    <Gate q={tp.q}>
      {() => (
        <Gate q={q}>
          {() => {
            const r = q.data!
            if (r.topic_id !== tp.id) return <ErrorBox message="القصة دي مش في الموضوع ده" />
            if (sc.isLoading) return <Loading />
            if (sc.error) return <ErrorBox message={sc.error.message} onRetry={() => sc.refetch()} />
            const groups = ((tp.t!.story_filters as { id: string; label: string }[] | null) ?? []).map((f) => [f.id, f.label] as [string, string])
            return (
              <>
                <Crumbs items={[tp.crumbs[0], tp.crumbs[1], [String(r.title)]]} />
                <Editor key={String(r.id)} row={r} scenes={(sc.data?.scenes as string[] | undefined) ?? []} hasScenes={!!sc.data} groups={groups} site={`${tp.site}/${r.slug}`} />
                <DeleteZone table="stories" pk="id" id={r.id as number} name={String(r.title)} warning="القصة ونصها هيتمسحوا من الموقع. مفيش رجوع." onDeleted={() => nav(tp.base)} />
              </>
            )
          }}
        </Gate>
      )}
    </Gate>
  )
}

type Base = { row: Row; scenes: string[]; hasScenes: boolean }

function Editor(props: Base & { groups: [string, string][]; site: string }) {
  const qc = useQueryClient()
  const [base, setBase] = useState<Base>(props)
  const [row, setRow] = useState(props.row)
  const [scenes, setScenes] = useState(props.scenes)
  const [saved, setSaved] = useState(false)
  const fields = useMemo(() => storyFields(props.groups), [props.groups])
  const rowDirty = JSON.stringify(row) !== JSON.stringify(base.row)
  const scDirty = !base.hasScenes || JSON.stringify(scenes) !== JSON.stringify(base.scenes)
  const dirty = rowDirty || scDirty
  useUnsavedWarning(dirty)
  const question = row.question as StoryQuestion
  const activity = row.activity as StoryActivity
  const save = useMutation({
    mutationFn: async () => {
      const missing = fields.filter((f) => f.required && (row[f.k] == null || row[f.k] === '')).map((f) => f.label)
      const errs = [...(missing.length ? ['لازم تملا: ' + missing.join('، ')] : []), ...(Number(row.age_min) > Number(row.age_max) ? ['"من سن" أكبر من "لحد سن"'] : []), ...storyProblems(scenes, question, activity)]
      if (errs.length) throw new Error(errs.join(' • '))
      if (rowDirty) {
        const keys = [...fields.filter((f) => !f.readOnly).map((f) => f.k), 'question', 'activity']
        await updateRow('stories', 'id', row.id as number, Object.fromEntries(keys.filter((k) => JSON.stringify(row[k]) !== JSON.stringify(base.row[k])).map((k) => [k, row[k]])))
      }
      if (scDirty) {
        const { error } = await db.from('story_scenes').upsert({ story_id: row.id, scenes })
        if (error) throw new Error(error.message)
      }
    },
    onSuccess: async () => {
      setBase({ row, scenes, hasScenes: true })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      await qc.invalidateQueries()
    },
  })
  return (
    <section className="min-w-0">
      <SaveBar
        title={`📖 ${base.row.title}`}
        dirty={dirty}
        pending={save.isPending}
        saved={saved}
        onRevert={() => {
          setRow(base.row)
          setScenes(base.scenes)
        }}
        onSave={() => save.mutate()}
        extra={<SiteLink path={props.site} />}
      />
      {save.error && (
        <div className="mb-4">
          <ErrorBox message={save.error.message} />
        </div>
      )}
      <div className="grid gap-5 xl:grid-cols-[24rem_1fr]">
        <div className="card h-fit p-5">
          <h3 className="mb-3 text-lg font-extrabold text-gold-200">بيانات القصة</h3>
          <RecordForm fields={fields} value={row} onChange={setRow} />
        </div>
        <div className="min-w-0 space-y-5">
          <ScenesEditor value={scenes} onChange={setScenes} />
          <QuestionBox value={question} onChange={(v) => setRow({ ...row, question: v })} />
          <ActivityBox value={activity} onChange={(v) => setRow({ ...row, activity: v })} />
        </div>
      </div>
    </section>
  )
}
