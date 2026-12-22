// نموذج بيتعمل لوحده من أي بيانات JSON: نصوص، أرقام، صح/غلط، قوايم، ومجموعات
import { createContext, useContext, useId } from 'react'
import { enums, hintOf, labelOf as baseLabel, sortKeys } from './labels'

// أسماء خاصة بنموذج معيّن (بتغلب على الأسماء العامة)
const Labels = createContext<Record<string, string>>({})
const useLabel = () => {
  const own = useContext(Labels)
  return (k: string) => own[k] ?? baseLabel(k)
}

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json }
const isObj = (v: Json): v is { [k: string]: Json } => !!v && typeof v === 'object' && !Array.isArray(v)

export default function JsonForm({ value, onChange, labels = {} }: { value: Json; onChange: (v: Json) => void; labels?: Record<string, string> }) {
  return (
    <Labels.Provider value={labels}>
      <Node name="" value={value} onChange={onChange} depth={0} />
    </Labels.Provider>
  )
}

function Node({ name, value, onChange, depth }: { name: string; value: Json; onChange: (v: Json) => void; depth: number }) {
  if (isObj(value)) return <ObjectNode name={name} value={value} onChange={onChange} depth={depth} />
  if (Array.isArray(value)) return <ArrayNode name={name} value={value} onChange={onChange} depth={depth} />
  return <Field name={name} value={value} onChange={onChange} />
}

function ObjectNode({ name, value, onChange, depth }: { name: string; value: { [k: string]: Json }; onChange: (v: Json) => void; depth: number }) {
  const labelOf = useLabel()
  const fields = sortKeys(Object.keys(value)).map((k) => (
    <Node key={k} name={k} value={value[k]} depth={depth + 1} onChange={(v) => onChange({ ...value, [k]: v })} />
  ))
  if (depth === 0) return <div className="space-y-4">{fields}</div>
  // عنصر جوه قايمة: الخانات على طول من غير إطار تاني
  if (/^\d+$/.test(name)) return <div className="grid gap-3 sm:grid-cols-2">{fields}</div>
  return (
    <fieldset className="rounded-2xl border border-gold-400/25 bg-night-950/40 p-4">
      {name && <legend className="px-2 text-base font-extrabold text-gold-200">{labelOf(name)}</legend>}
      <div className="space-y-3">{fields}</div>
    </fieldset>
  )
}

// عنصر جديد بنفس شكل أول عنصر بس فاضي
function blank(sample: Json | undefined): Json {
  if (sample === undefined || typeof sample === 'string' || sample === null) return ''
  if (typeof sample === 'number') return 0
  if (typeof sample === 'boolean') return false
  if (Array.isArray(sample)) return []
  return Object.fromEntries(Object.entries(sample).map(([k, v]) => [k, blank(v)]))
}

function ArrayNode({ name, value, onChange, depth }: { name: string; value: Json[]; onChange: (v: Json) => void; depth: number }) {
  const labelOf = useLabel()
  const set = (i: number, v: Json) => onChange(value.map((x, j) => (j === i ? v : x)))
  const move = (i: number, d: number) => {
    const a = [...value]
    ;[a[i], a[i + d]] = [a[i + d], a[i]]
    onChange(a)
  }
  const simple = value.every((x) => !isObj(x) && !Array.isArray(x))
  return (
    <fieldset className="rounded-2xl border border-gold-400/25 bg-night-950/40 p-4">
      <legend className="px-2 text-base font-extrabold text-gold-200">
        {labelOf(name)} <span className="text-sm font-bold text-lilac">({value.length})</span>
      </legend>
      <ol className={simple ? 'space-y-2' : 'space-y-3'}>
        {value.map((item, i) => (
          <li key={i} className={simple ? 'flex items-center gap-2' : 'rounded-xl bg-night-900/70 p-3'}>
            {!simple && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-lilac">#{i + 1}</span>
                <ItemTools i={i} n={value.length} move={move} remove={() => onChange(value.filter((_, j) => j !== i))} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <Node name={simple ? '' : String(i)} value={item} depth={depth + 1} onChange={(v) => set(i, v)} />
            </div>
            {simple && <ItemTools i={i} n={value.length} move={move} remove={() => onChange(value.filter((_, j) => j !== i))} />}
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...value, blank(value[0])])} className="mt-3 rounded-full border border-dashed border-gold-400/60 px-4 py-1.5 text-sm font-bold text-gold-200 hover:bg-gold-400/10">
        + إضافة
      </button>
    </fieldset>
  )
}

function ItemTools({ i, n, move, remove }: { i: number; n: number; move: (i: number, d: number) => void; remove: () => void }) {
  const b = 'grid h-8 w-8 place-items-center rounded-lg text-sm hover:bg-white/10 disabled:opacity-25'
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" className={b} disabled={i === 0} onClick={() => move(i, -1)} aria-label="لفوق" title="لفوق">
        ▲
      </button>
      <button type="button" className={b} disabled={i === n - 1} onClick={() => move(i, 1)} aria-label="لتحت" title="لتحت">
        ▼
      </button>
      <button type="button" className={`${b} text-rose-300`} onClick={remove} aria-label="مسح" title="مسح">
        ✕
      </button>
    </div>
  )
}

function Field({ name, value, onChange }: { name: string; value: string | number | boolean | null; onChange: (v: Json) => void }) {
  const labelOf = useLabel()
  const id = useId()
  const label = name && !/^\d+$/.test(name) ? labelOf(name) : null
  if (typeof value === 'boolean')
    return (
      <label className="flex items-center gap-2 font-bold">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-gold-400" />
        {label}
      </label>
    )
  const text = value === null ? '' : String(value)
  const opts = enums[name]
  if (opts && typeof value === 'string')
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-bold text-lilac">
          {label}
        </label>
        <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          {!opts.some(([v]) => v === value) && <option value={value}>{value || '—'}</option>}
          {opts.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
    )
  const hint = typeof value === 'number' ? undefined : hintOf(name, text)
  const ltr = name === 'to' || name === 'id' || name.endsWith('image') || name === 'key' || name === 'color' || name.endsWith('_more') || name.endsWith('email')
  const long = text.length > 60
  const common = {
    id,
    className: 'input',
    dir: ltr ? 'ltr' : 'auto',
    value: text,
    'aria-label': label ?? undefined,
  }
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-bold text-lilac">
          {label}
        </label>
      )}
      {typeof value === 'number' ? (
        <input {...common} type="number" onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
      ) : long ? (
        <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        // الخانة الفاضية اللي كانت null بترجع null (يعني "مش ظاهر" في الموقع)
        <div className="flex items-center gap-2">
          {/^#[0-9a-f]{6}$/i.test(text) && <input type="color" value={text} onChange={(e) => onChange(e.target.value)} aria-label="اختار اللون" className="h-10 w-10 shrink-0 cursor-pointer rounded-lg bg-transparent" />}
          <input {...common} onChange={(e) => onChange(e.target.value === '' && (value === null || name.endsWith('email')) ? null : e.target.value)} />
        </div>
      )}
      {hint && <p className="mt-1 text-xs text-gold-200/80">💡 {hint}</p>}
    </div>
  )
}
