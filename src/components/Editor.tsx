// أدوات الصفحات: شريط الحفظ، تأكيد المسح، إضافة عنصر جديد، قايمة مترتبة، مسار الصفحة
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import RecordForm, { type FieldDef } from './form/Fields'
import { deleteRow, insertRow, keyOf, reorder, slugOk, updateRow, type Key, type Pk, type Row } from '../lib/db'
import { ErrorBox } from './ui'

const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '')

export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="مكانك" className="mb-3 flex flex-wrap items-center gap-1 text-sm font-bold text-lilac">
      {items.map(([label, to], i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden>‹</span>}
          {to ? (
            <Link to={to} className="hover:text-gold-200 hover:underline">
              {label}
            </Link>
          ) : (
            <span className="text-gold-200">{label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function SiteLink({ path }: { path?: string }) {
  if (!SITE || !path) return null
  return (
    <a href={SITE + path} target="_blank" rel="noreferrer" className="rounded-full px-3 py-1.5 text-sm font-bold text-gold-200 hover:bg-white/5">
      ↗ شوفها في الموقع
    </a>
  )
}

// تحذير لو قفل الصفحة من غير ما يحفظ
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])
}

export function SaveBar({ title, dirty, pending, saved, onRevert, onSave, extra, sticky = true }: { title: ReactNode; dirty: boolean; pending: boolean; saved: boolean; onRevert: () => void; onSave: () => void; extra?: ReactNode; sticky?: boolean }) {
  return (
    <div className={`card ${sticky ? 'sticky top-[3.25rem] z-10 md:top-2' : ''} mb-4 flex flex-wrap items-center justify-between gap-3 p-3`}>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        {saved && (
          <span role="status" className="font-bold text-emerald-300">
            ✓ اتحفظ
          </span>
        )}
        {dirty && !pending && <span className="text-sm font-bold text-gold-300">فيه تعديلات مش محفوظة</span>}
        <button type="button" disabled={!dirty || pending} onClick={onRevert} className="rounded-full border border-white/20 px-4 py-1.5 font-bold disabled:opacity-40">
          تراجع
        </button>
        <button type="button" disabled={!dirty || pending} onClick={onSave} className="btn-gold rounded-full px-6 py-1.5 font-extrabold disabled:opacity-40">
          {pending ? 'بيحفظ…' : 'حفظ'}
        </button>
      </div>
    </div>
  )
}

const missing = (fields: FieldDef[], row: Row) =>
  fields.filter((f) => f.required && (!f.show || f.show(row)) && (row[f.k] == null || row[f.k] === '')).map((f) => f.label)

// تعديل صف واحد: النموذج + الحفظ
export function RecordEditor({ table, pk, row, fields, title, sitePath, normalize = (r) => r }: { table: string; pk: Pk; row: Row; fields: FieldDef[]; title: ReactNode; sitePath?: string; normalize?: (r: Row) => Row }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState<Row>(row)
  const [saved, setSaved] = useState(false)
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(row), [draft, row])
  useUnsavedWarning(dirty)
  const save = useMutation({
    mutationFn: async () => {
      const empty = missing(fields, draft)
      if (empty.length) throw new Error('لازم تملا: ' + empty.join('، '))
      const patch = Object.fromEntries(fields.filter((f) => !f.readOnly && JSON.stringify(draft[f.k]) !== JSON.stringify(row[f.k])).map((f) => [f.k, draft[f.k]]))
      await updateRow(table, pk, row, patch)
    },
    onSuccess: async () => {
      await qc.invalidateQueries()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    },
  })
  return (
    <section className="min-w-0">
      <SaveBar title={title} dirty={dirty} pending={save.isPending} saved={saved} onRevert={() => setDraft(row)} onSave={() => save.mutate()} extra={<SiteLink path={sitePath} />} />
      {save.error && (
        <div className="mb-4">
          <ErrorBox message={save.error.message} />
        </div>
      )}
      <div className="card p-5">
        <RecordForm fields={fields} value={draft} onChange={(r) => setDraft(normalize(r))} />
      </div>
    </section>
  )
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
        <h2 className="mb-4 text-xl font-extrabold text-gold-200">{title}</h2>
        {children}
      </div>
    </div>
  )
}

// إضافة عنصر جديد: بيطلب الخانات الأساسية بس، والباقي يتعدّل بعدين
export function NewButton({ label, table, fields, base, prepare = (r) => r, onCreated }: { label: string; table: string; fields: FieldDef[]; base: Row; prepare?: (row: Row) => Row; onCreated: (row: Row) => void }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const init = () => ({ ...base, ...Object.fromEntries(fields.map((f) => [f.k, base[f.k] ?? (f.type === 'tags' ? [] : f.type === 'select' && f.required ? (f.options[0]?.[0] ?? null) : f.type === 'bool' ? false : null)])) })
  const [draft, setDraft] = useState<Row>(init)
  const add = useMutation({
    mutationFn: async () => {
      const empty = missing(fields, draft)
      if (empty.length) throw new Error('لازم تملا: ' + empty.join('، '))
      if ('slug' in draft && !slugOk(String(draft.slug))) throw new Error('الاسم المختصر لازم يكون حروف إنجليزي صغيرة وأرقام وشَرطة (-) بس، زي: my-topic')
      return insertRow(table, prepare(draft))
    },
    onSuccess: async (row) => {
      await qc.invalidateQueries()
      setOpen(false)
      onCreated(row)
    },
  })
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDraft(init())
          add.reset()
          setOpen(true)
        }}
        className="btn-gold rounded-full px-5 py-2 font-extrabold"
      >
        + {label}
      </button>
      {open && (
        <Modal title={label} onClose={() => setOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              add.mutate()
            }}
          >
            <RecordForm fields={fields} value={draft} onChange={setDraft} />
            {add.error && (
              <div className="mt-4">
                <ErrorBox message={add.error.message} />
              </div>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-white/20 px-4 py-2 font-bold">
                إلغاء
              </button>
              <button type="submit" disabled={add.isPending} className="btn-gold rounded-full px-6 py-2 font-extrabold disabled:opacity-50">
                {add.isPending ? 'بيضيف…' : 'إضافة'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

// مسح بتأكيد: لازم يكتب اسم العنصر
export function DeleteZone({ table, pk, id, name, warning, onDeleted }: { table: string; pk: Pk; id: Key; name: string; warning: string; onDeleted: () => void }) {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const del = useMutation({
    mutationFn: () => deleteRow(table, pk, id),
    onSuccess: async () => {
      setOpen(false)
      onDeleted()
      await qc.invalidateQueries()
    },
  })
  return (
    <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/5 p-4">
      <h3 className="font-extrabold text-rose-200">منطقة الخطر</h3>
      <p className="mt-1 text-sm text-rose-100/80">{warning}</p>
      <button type="button" onClick={() => setOpen(true)} className="mt-3 rounded-full bg-rose-500/80 px-5 py-1.5 font-bold text-white hover:bg-rose-500">
        مسح "{name}"
      </button>
      {open && (
        <Modal title="متأكد إنك عايز تمسح؟" onClose={() => setOpen(false)}>
          <p className="text-rose-100">{warning}</p>
          <p className="mt-3 text-lilac">
            اكتب <b className="text-gold-200">{name}</b> عشان تأكد:
          </p>
          <input className="input mt-2" value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="اكتب الاسم للتأكيد" />
          {del.error && (
            <div className="mt-3">
              <ErrorBox message={del.error.message} />
            </div>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-white/20 px-4 py-2 font-bold">
              إلغاء
            </button>
            <button type="button" disabled={typed.trim() !== name.trim() || del.isPending} onClick={() => del.mutate()} className="rounded-full bg-rose-500 px-6 py-2 font-extrabold text-white disabled:opacity-40">
              {del.isPending ? 'بيمسح…' : 'امسح نهائيًا'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// قايمة عناصر بتترتب بالأسهم، والترتيب بيتحفظ على طول
export function SortList({ table, pk, rows, render, empty = 'لسه مفيش حاجة هنا' }: { table: string; pk: Pk; rows: Row[]; render: (row: Row) => ReactNode; empty?: string }) {
  const qc = useQueryClient()
  const [local, setLocal] = useState<Row[] | null>(null)
  const list = local ?? rows
  const save = useMutation({
    mutationFn: (next: Row[]) => reorder(table, pk, next),
    onSettled: async () => {
      await qc.invalidateQueries()
      setLocal(null)
    },
  })
  const move = (i: number, d: number) => {
    const next = [...list]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    setLocal(next)
    save.mutate(next)
  }
  if (!list.length) return <p className="card p-6 text-center text-lilac">{empty}</p>
  const b = 'grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-20'
  return (
    <>
      {save.error && <ErrorBox message={save.error.message} />}
      <ol className="space-y-2">
        {list.map((r, i) => (
          <li key={keyOf(pk, r)} className="card flex items-center gap-3 p-2 pe-3">
            <div className="flex flex-col">
              <button type="button" className={b} disabled={i === 0 || save.isPending} onClick={() => move(i, -1)} aria-label="لفوق" title="لفوق">
                ▲
              </button>
              <button type="button" className={b} disabled={i === list.length - 1 || save.isPending} onClick={() => move(i, 1)} aria-label="لتحت" title="لتحت">
                ▼
              </button>
            </div>
            <div className="min-w-0 flex-1">{render(r)}</div>
          </li>
        ))}
      </ol>
    </>
  )
}
