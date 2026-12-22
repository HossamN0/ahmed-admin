// نموذج لأي صف في جدول: كل خانة ليها نوع (نص، صورة، اختيار، قايمة...) واسم عربي
import { useId, useState } from 'react'
import { mediaUrl } from '../../lib/supabase'
import { MediaPicker } from '../MediaBrowser'
import type { Row } from '../../lib/db'
import JsonForm, { type Json } from './JsonForm'

type Base = {
  k: string
  label: string
  hint?: string
  required?: boolean
  ltr?: boolean
  readOnly?: boolean
  show?: (row: Row) => boolean
}
export type FieldDef = Base &
  (
    | { type: 'text' | 'textarea' | 'number' | 'image' | 'tags' | 'bool' | 'date' }
    | { type: 'select'; options: [string, string][]; numeric?: boolean }
    | { type: 'json'; template: Json; labels?: Record<string, string> }
  )

export default function RecordForm({ fields, value, onChange }: { fields: FieldDef[]; value: Row; onChange: (v: Row) => void }) {
  return (
    <div className="space-y-4">
      {fields
        .filter((f) => !f.show || f.show(value))
        .map((f) => (
          <Field key={f.k} f={f} value={value[f.k]} onChange={(v) => onChange({ ...value, [f.k]: v })} />
        ))}
    </div>
  )
}

function Label({ id, f }: { id: string; f: FieldDef }) {
  return (
    <label htmlFor={id} className="mb-1 block text-sm font-bold text-lilac">
      {f.label} {f.required && <span aria-hidden className="text-rose-300">*</span>}
    </label>
  )
}

const Hint = ({ children }: { children?: string }) => (children ? <p className="mt-1 text-xs text-gold-200/80">💡 {children}</p> : null)

function Field({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId()
  // الخانة الاختيارية الفاضية بتتحفظ null (يعني "مش ظاهرة" في الموقع)
  const text = (s: string) => onChange(s === '' && !f.required ? null : s)
  const str = value == null ? '' : String(value)

  if (f.type === 'bool')
    return (
      <div>
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={Boolean(value)} disabled={f.readOnly} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-gold-400" />
          {f.label}
        </label>
        <Hint>{f.hint}</Hint>
      </div>
    )

  if (f.type === 'json') {
    const v = value as Json | null
    return (
      <div>
        {v == null ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-white/20 p-4">
            <span className="font-bold text-lilac">{f.label}: مش موجود</span>
            <button type="button" onClick={() => onChange(f.template)} className="rounded-full border border-gold-400/60 px-4 py-1.5 text-sm font-bold text-gold-200 hover:bg-gold-400/10">
              + إضافة
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-gold-400/30 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-extrabold text-gold-200">{f.label}</span>
              {!f.required && (
                <button type="button" onClick={() => onChange(null)} className="text-sm font-bold text-rose-300 hover:underline">
                  شيله
                </button>
              )}
            </div>
            <JsonForm value={v} onChange={onChange} labels={f.labels} />
          </div>
        )}
        <Hint>{f.hint}</Hint>
      </div>
    )
  }

  if (f.type === 'tags') return <TagsField id={id} f={f} value={(value as string[]) ?? []} onChange={onChange} />

  const common = { id, className: 'input', disabled: f.readOnly, dir: f.ltr ? 'ltr' : 'auto', required: f.required }
  return (
    <div>
      <Label id={id} f={f} />
      {f.type === 'select' ? (
        <select {...common} value={str} onChange={(e) => (f.numeric ? onChange(e.target.value === '' ? null : Number(e.target.value)) : text(e.target.value))}>
          {!f.required && <option value="">— مفيش —</option>}
          {f.options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      ) : f.type === 'number' ? (
        <input {...common} type="number" value={str} onChange={(e) => onChange(e.target.value === '' ? (f.required ? 0 : null) : Number(e.target.value))} />
      ) : f.type === 'textarea' ? (
        <textarea {...common} rows={4} value={str} onChange={(e) => text(e.target.value)} />
      ) : f.type === 'image' ? (
        <ImageInput common={common} value={str} onChange={text} />
      ) : f.type === 'date' ? (
        <div className="flex gap-2">
          <input {...common} type="date" value={str} onChange={(e) => text(e.target.value)} />
          <button type="button" onClick={() => text(new Date().toLocaleDateString('en-CA'))} className="shrink-0 rounded-full border border-white/20 px-4 text-sm font-bold">
            النهارده
          </button>
        </div>
      ) : (
        <input {...common} value={str} onChange={(e) => text(e.target.value)} />
      )}
      <Hint>{f.hint}</Hint>
    </div>
  )
}

export function Thumb({ path, size = 'h-14 w-14' }: { path?: string | null; size?: string }) {
  const [bad, setBad] = useState<string | null>(null)
  const src = mediaUrl(path)
  return (
    <div className={`${size} shrink-0 overflow-hidden rounded-xl bg-night-950 ring-1 ring-white/10`}>
      {src && bad !== src ? (
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setBad(src)} />
      ) : (
        <div className="grid h-full place-items-center text-xl opacity-50" title={src ? 'الصورة مش موجودة' : 'مفيش صورة'}>
          🖼️
        </div>
      )}
    </div>
  )
}

function TagsField({ id, f, value, onChange }: { id: string; f: FieldDef; value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const v = draft.trim()
    if (v) onChange([...value, v])
    setDraft('')
  }
  return (
    <div>
      <Label id={id} f={f} />
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-night-950/50 p-2">
        {value.map((t, i) => (
          <span key={i} className="flex items-center gap-1 rounded-full bg-gold-400/15 px-3 py-1 font-bold text-gold-100">
            {t}
            <button type="button" aria-label={`مسح ${t}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-rose-300 hover:text-rose-200">
              ✕
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',' || e.key === '،') {
              e.preventDefault()
              add()
            }
          }}
          onBlur={add}
          placeholder="اكتب واضغط Enter"
          className="min-w-32 flex-1 bg-transparent px-2 py-1 outline-none"
        />
      </div>
      <Hint>{f.hint}</Hint>
    </div>
  )
}

function ImageInput({ common, value, onChange }: { common: Record<string, unknown>; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => setOpen(true)} title="اختار أو ارفع صورة" aria-label="اختار أو ارفع صورة" className="shrink-0 rounded-xl hover:ring-2 hover:ring-gold-400">
        <Thumb path={value} />
      </button>
      <input {...common} dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} placeholder="learn/picture.webp" />
      <button type="button" onClick={() => setOpen(true)} className="shrink-0 rounded-full border border-gold-400/60 px-3 py-2 text-sm font-bold text-gold-200 hover:bg-gold-400/10">
        🖼️ اختار
      </button>
      {open && <MediaPicker bucket="media" current={value} onPick={onChange} onClose={() => setOpen(false)} />}
    </div>
  )
}
