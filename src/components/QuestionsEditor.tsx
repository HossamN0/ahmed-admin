// محرّر أسئلة الدرس التفاعلي: اختيار من متعدد، ترتيب، دفع فلوس، أو أسئلة حساب تلقائية
import { useId, type ReactNode } from 'react'

export type Visual =
  | { kind: 'emoji'; text: string }
  | { kind: 'shape'; shape: string }
  | { kind: 'big'; text: string }
  | { kind: 'clock'; h: number; m: number }
  | { kind: 'ruler'; cm: number; item: string }
  | { kind: 'money'; amounts: number[] }
export type Question =
  | { type: 'choice'; prompt: string; say?: string; visual: Visual; options: string[]; answer: number }
  | { type: 'order'; prompt: string; desc?: boolean; items: { label: string; value: number; size?: number }[] }
  | { type: 'pay'; prompt: string; item: string; price: number; coins: number[] }
export type Gen = { kind: 'add' | 'sub' | 'mixed'; max: number; count: number; seconds?: number }
export type Config = { questions: Question[] } | { gen: Gen }

export const SHAPES: [string, string][] = [
  ['circle', '⚪ دائرة'],
  ['square', '🟥 مربع'],
  ['triangle', '🔺 مثلث'],
  ['rectangle', '▬ مستطيل'],
  ['star', '⭐ نجمة'],
  ['heart', '❤️ قلب'],
  ['rhombus', '🔷 معيّن'],
  ['hexagon', '⬡ سداسي'],
]
const shapeName = (s: string) => SHAPES.find(([k]) => k === s)?.[1] ?? s
const VISUALS: [Visual['kind'], string][] = [
  ['emoji', 'إيموجي'],
  ['big', 'كلام كبير'],
  ['shape', 'شكل'],
  ['clock', 'ساعة'],
  ['ruler', 'مسطرة'],
  ['money', 'فلوس'],
]
const blankVisual = (k: Visual['kind']): Visual =>
  ({ emoji: { kind: 'emoji', text: '⭐' }, big: { kind: 'big', text: '' }, shape: { kind: 'shape', shape: 'circle' }, clock: { kind: 'clock', h: 3, m: 0 }, ruler: { kind: 'ruler', cm: 5, item: '✏️' }, money: { kind: 'money', amounts: [1] } })[k] as Visual
const blank = {
  choice: (): Question => ({ type: 'choice', prompt: '', visual: { kind: 'emoji', text: '⭐' }, options: ['', ''], answer: 0 }),
  order: (): Question => ({ type: 'order', prompt: '', items: [{ label: '١', value: 1 }, { label: '٢', value: 2 }, { label: '٣', value: 3 }] }),
  pay: (): Question => ({ type: 'pay', prompt: '', item: '🍭', price: 5, coins: [1, 2, 5] }),
}
const typeName = { choice: 'اختيار من متعدد', order: 'ترتيب', pay: 'ادفع الفلوس' }
const nums = (s: string) => s.split(/[,،\s]+/).filter(Boolean).map(Number).filter((n) => !Number.isNaN(n))

// مشاكل في الأسئلة قبل الحفظ (بترجع جمل بالعربي)
export function problems(c: Config): string[] {
  if ('gen' in c) return c.gen.max < 1 || c.gen.count < 1 ? ['عدد الأسئلة وأكبر رقم لازم يكونوا أكبر من صفر'] : []
  if (!c.questions.length) return ['لازم سؤال واحد على الأقل']
  const out: string[] = []
  c.questions.forEach((q, i) => {
    const n = `سؤال ${i + 1}: `
    if (!q.prompt.trim()) out.push(n + 'السؤال فاضي')
    if (q.type === 'choice') {
      if (q.options.length < 2) out.push(n + 'لازم اختيارين على الأقل')
      if (q.options.some((o) => !o.trim())) out.push(n + 'فيه اختيار فاضي')
      if (q.answer < 0 || q.answer >= q.options.length) out.push(n + 'اختار الإجابة الصح')
    }
    if (q.type === 'order' && q.items.length < 2) out.push(n + 'لازم حاجتين على الأقل للترتيب')
    if (q.type === 'order' && q.items.some((x) => !x.label.trim())) out.push(n + 'فيه عنصر من غير اسم')
    if (q.type === 'pay' && (q.price <= 0 || !q.coins.length)) out.push(n + 'السعر والفلوس المتاحة لازم يتملوا')
  })
  return out
}

const In = (p: { label: string; children: ReactNode; className?: string }) => (
  <label className={`block ${p.className ?? ''}`}>
    <span className="mb-1 block text-sm font-bold text-lilac">{p.label}</span>
    {p.children}
  </label>
)
const tool = 'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm hover:bg-white/10 disabled:opacity-20'

export default function QuestionsEditor({ value, onChange }: { value: Config; onChange: (c: Config) => void }) {
  const gen = 'gen' in value
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="نوع الأسئلة" className="flex flex-wrap gap-2">
        {[
          [false, '✍️ أسئلة بكتبها بنفسي'],
          [true, '🎲 أسئلة حساب تلقائية'],
        ].map(([g, l]) => (
          <button
            key={String(g)}
            type="button"
            role="radio"
            aria-checked={gen === g}
            onClick={() => gen !== g && onChange(g ? { gen: { kind: 'add', max: 10, count: 8 } } : { questions: [blank.choice()] })}
            className={`rounded-full px-4 py-2 font-bold ${gen === g ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}
          >
            {l as string}
          </button>
        ))}
      </div>
      {gen ? <GenForm g={value.gen} onChange={(g) => onChange({ gen: g })} /> : <List qs={value.questions} onChange={(qs) => onChange({ questions: qs })} />}
    </div>
  )
}

function GenForm({ g, onChange }: { g: Gen; onChange: (g: Gen) => void }) {
  return (
    <div className="card grid gap-4 p-4 sm:grid-cols-2">
      <p className="text-sm text-lilac sm:col-span-2">الموقع بيعمل أسئلة جديدة كل مرة بأرقام عشوائية.</p>
      <In label="نوع العملية">
        <select className="input" value={g.kind} onChange={(e) => onChange({ ...g, kind: e.target.value as Gen['kind'] })}>
          <option value="add">جمع ➕</option>
          <option value="sub">طرح ➖</option>
          <option value="mixed">جمع وطرح</option>
        </select>
      </In>
      <In label="أكبر رقم">
        <input className="input" type="number" min={1} value={g.max} onChange={(e) => onChange({ ...g, max: Number(e.target.value) })} />
      </In>
      <In label="عدد الأسئلة">
        <input className="input" type="number" min={1} value={g.count} onChange={(e) => onChange({ ...g, count: Number(e.target.value) })} />
      </In>
      <In label="وقت لكل سؤال بالثواني (فاضي = من غير وقت)">
        <input
          className="input"
          type="number"
          min={0}
          value={g.seconds ?? ''}
          onChange={(e) => {
            const { seconds: _s, ...rest } = g
            onChange(e.target.value ? { ...rest, seconds: Number(e.target.value) } : rest)
          }}
        />
      </In>
    </div>
  )
}

function List({ qs, onChange }: { qs: Question[]; onChange: (qs: Question[]) => void }) {
  const set = (i: number, q: Question) => onChange(qs.map((x, j) => (j === i ? q : x)))
  const move = (i: number, d: number) => {
    const a = [...qs]
    ;[a[i], a[i + d]] = [a[i + d], a[i]]
    onChange(a)
  }
  return (
    <>
      <ol className="space-y-3">
        {qs.map((q, i) => (
          <li key={i} className="card p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-gold-200">
                سؤال {i + 1} <span className="ms-1 rounded-full bg-sky-500/20 px-2 py-0.5 text-xs text-sky-100">{typeName[q.type]}</span>
              </h3>
              <div className="flex gap-1">
                <button type="button" className={tool} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`سؤال ${i + 1} لفوق`} title="لفوق">
                  ▲
                </button>
                <button type="button" className={tool} disabled={i === qs.length - 1} onClick={() => move(i, 1)} aria-label={`سؤال ${i + 1} لتحت`} title="لتحت">
                  ▼
                </button>
                <button type="button" className={tool} onClick={() => onChange([...qs.slice(0, i + 1), structuredClone(q), ...qs.slice(i + 1)])} aria-label={`نسخ سؤال ${i + 1}`} title="نسخة">
                  ⧉
                </button>
                <button type="button" className={`${tool} text-rose-300`} onClick={() => onChange(qs.filter((_, j) => j !== i))} aria-label={`مسح سؤال ${i + 1}`} title="مسح">
                  ✕
                </button>
              </div>
            </div>
            <In label="السؤال">
              <input className="input" value={q.prompt} onChange={(e) => set(i, { ...q, prompt: e.target.value })} aria-label={`نص سؤال ${i + 1}`} />
            </In>
            <div className="mt-3">
              {q.type === 'choice' ? <Choice n={i + 1} q={q} onChange={(x) => set(i, x)} /> : q.type === 'order' ? <Order n={i + 1} q={q} onChange={(x) => set(i, x)} /> : <Pay q={q} onChange={(x) => set(i, x)} />}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {(['choice', 'order', 'pay'] as const).map((t) => (
          <button key={t} type="button" onClick={() => onChange([...qs, blank[t]()])} className="rounded-full border border-dashed border-gold-400/60 px-4 py-2 font-bold text-gold-200 hover:bg-gold-400/10">
            + سؤال {typeName[t]}
          </button>
        ))}
      </div>
    </>
  )
}

function Choice({ n, q, onChange }: { n: number; q: Extract<Question, { type: 'choice' }>; onChange: (q: Question) => void }) {
  const v = q.visual
  const rid = useId()
  const setOpt = (i: number, o: string) => onChange({ ...q, options: q.options.map((x, j) => (j === i ? o : x)) })
  return (
    <div className="space-y-3">
      <In label="الصوت (لو عايز يتقال كلام غير السؤال)">
        <input className="input" value={q.say ?? ''} onChange={(e) => onChange(e.target.value ? { ...q, say: e.target.value } : (({ say: _s, ...r }) => r)(q))} />
      </In>
      <div className="rounded-xl bg-night-950/50 p-3">
        <div className="mb-2 text-sm font-bold text-lilac">الصورة اللي فوق السؤال</div>
        <div className="grid items-end gap-3 sm:grid-cols-3">
          <select className="input" aria-label={`سؤال ${n}: نوع الصورة`} value={v.kind} onChange={(e) => onChange({ ...q, visual: blankVisual(e.target.value as Visual['kind']) })}>
            {VISUALS.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
          {(v.kind === 'emoji' || v.kind === 'big') && <input className="input sm:col-span-2" aria-label={`سؤال ${n}: الكلام أو الإيموجي`} value={v.text} onChange={(e) => onChange({ ...q, visual: { ...v, text: e.target.value } })} />}
          {v.kind === 'shape' && (
            <select className="input sm:col-span-2" aria-label={`سؤال ${n}: الشكل`} value={v.shape} onChange={(e) => onChange({ ...q, visual: { ...v, shape: e.target.value } })}>
              {SHAPES.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          )}
          {v.kind === 'clock' && (
            <>
              <In label="الساعة"><input className="input" type="number" min={1} max={12} aria-label={`سؤال ${n}: الساعة`} value={v.h} onChange={(e) => onChange({ ...q, visual: { ...v, h: Number(e.target.value) } })} /></In>
              <In label="الدقايق"><input className="input" type="number" min={0} max={59} step={5} aria-label={`سؤال ${n}: الدقايق`} value={v.m} onChange={(e) => onChange({ ...q, visual: { ...v, m: Number(e.target.value) } })} /></In>
            </>
          )}
          {v.kind === 'ruler' && (
            <>
              <In label="الطول بالسنتي"><input className="input" type="number" min={1} max={15} aria-label={`سؤال ${n}: الطول بالسنتي`} value={v.cm} onChange={(e) => onChange({ ...q, visual: { ...v, cm: Number(e.target.value) } })} /></In>
              <In label="الحاجة (إيموجي)"><input className="input" aria-label={`سؤال ${n}: الحاجة اللي بتتقاس (إيموجي)`} value={v.item} onChange={(e) => onChange({ ...q, visual: { ...v, item: e.target.value } })} /></In>
            </>
          )}
          {v.kind === 'money' && <input className="input sm:col-span-2" dir="ltr" aria-label={`سؤال ${n}: الفلوس (أرقام بينها فاصلة)`} placeholder="5, 1, 1" key={v.amounts.join()} defaultValue={v.amounts.join(', ')} onBlur={(e) => onChange({ ...q, visual: { ...v, amounts: nums(e.target.value) } })} />}
        </div>
      </div>
      <fieldset>
        <legend className="mb-1 text-sm font-bold text-lilac">الاختيارات (علّم على الإجابة الصح)</legend>
        <ul className="space-y-2">
          {q.options.map((o, i) => {
            const isShape = o.startsWith('shape:')
            return (
              <li key={i} className={`flex items-center gap-2 rounded-xl p-1 ${q.answer === i ? 'bg-emerald-500/15 ring-1 ring-emerald-400/50' : ''}`}>
                <input type="radio" name={rid} checked={q.answer === i} onChange={() => onChange({ ...q, answer: i })} className="h-5 w-5 shrink-0 accent-emerald-400" aria-label={`سؤال ${n}: الاختيار ${i + 1} هو الصح`} />
                <select className="input !w-20 shrink-0 px-2" aria-label={`سؤال ${n}: نوع الاختيار ${i + 1}`} value={isShape ? 'shape' : 'text'} onChange={(e) => setOpt(i, e.target.value === 'shape' ? 'shape:circle' : '')}>
                  <option value="text">كلام</option>
                  <option value="shape">شكل</option>
                </select>
                {isShape ? (
                  <select className="input min-w-0 flex-1" aria-label={`سؤال ${n}: الاختيار ${i + 1}`} value={o.slice(6)} onChange={(e) => setOpt(i, 'shape:' + e.target.value)}>
                    {SHAPES.map(([k]) => (
                      <option key={k} value={k}>
                        {shapeName(k)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input className="input min-w-0 flex-1" aria-label={`سؤال ${n}: الاختيار ${i + 1}`} value={o} onChange={(e) => setOpt(i, e.target.value)} />
                )}
                <button
                  type="button"
                  className={`${tool} text-rose-300`}
                  disabled={q.options.length <= 2}
                  onClick={() => onChange({ ...q, options: q.options.filter((_, j) => j !== i), answer: q.answer === i ? 0 : q.answer > i ? q.answer - 1 : q.answer })}
                  aria-label={`سؤال ${n}: مسح الاختيار ${i + 1}`}
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
        {q.options.length < 6 && (
          <button type="button" onClick={() => onChange({ ...q, options: [...q.options, ''] })} className="mt-2 text-sm font-bold text-gold-200 hover:underline">
            + اختيار
          </button>
        )}
      </fieldset>
    </div>
  )
}

function Order({ n, q, onChange }: { n: number; q: Extract<Question, { type: 'order' }>; onChange: (q: Question) => void }) {
  const setItem = (i: number, patch: Partial<{ label: string; value: number; size?: number }>) => onChange({ ...q, items: q.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 font-bold">
        <input type="checkbox" checked={Boolean(q.desc)} onChange={(e) => onChange(e.target.checked ? { ...q, desc: true } : (({ desc: _d, ...r }) => r)(q))} className="h-5 w-5 accent-gold-400" />
        الترتيب من الأكبر للأصغر (لو مش متعلّم: من الأصغر للأكبر)
      </label>
      <p className="text-xs text-gold-200/80">💡 الحاجات بتظهر للطفل متلخبطة، وهو بيرتّبها حسب "الرقم" اللي هنا.</p>
      <ul className="space-y-2">
        {q.items.map((it, i) => (
          <li key={i} className="grid grid-cols-[1fr_6rem_auto] items-center gap-2">
            <input className="input" aria-label={`سؤال ${n}: اسم العنصر ${i + 1}`} placeholder="اللي بيظهر" value={it.label} onChange={(e) => setItem(i, { label: e.target.value })} />
            <input className="input" type="number" aria-label={`سؤال ${n}: رقم ترتيب العنصر ${i + 1}`} title="رقم الترتيب" value={it.value} onChange={(e) => setItem(i, { value: Number(e.target.value) })} />
            <button type="button" className={`${tool} text-rose-300`} disabled={q.items.length <= 2} onClick={() => onChange({ ...q, items: q.items.filter((_, j) => j !== i) })} aria-label={`سؤال ${n}: مسح العنصر ${i + 1}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange({ ...q, items: [...q.items, { label: '', value: q.items.length + 1 }] })} className="text-sm font-bold text-gold-200 hover:underline">
        + عنصر
      </button>
    </div>
  )
}

function Pay({ q, onChange }: { q: Extract<Question, { type: 'pay' }>; onChange: (q: Question) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <In label="الحاجة اللي هيشتريها (إيموجي)">
        <input className="input" value={q.item} onChange={(e) => onChange({ ...q, item: e.target.value })} />
      </In>
      <In label="السعر">
        <input className="input" type="number" min={1} value={q.price} onChange={(e) => onChange({ ...q, price: Number(e.target.value) })} />
      </In>
      <In label="الفلوس اللي قدامه (بينها فاصلة)">
        <input className="input" dir="ltr" placeholder="1, 2, 5" key={q.coins.join()} defaultValue={q.coins.join(', ')} onBlur={(e) => onChange({ ...q, coins: nums(e.target.value) })} />
      </In>
    </div>
  )
}
