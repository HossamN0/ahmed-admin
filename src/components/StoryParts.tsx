// محرّرات أجزاء القصة: المشاهد (فقرات)، سؤال القصة، النشاط الورقي
import type { ReactNode } from 'react'

const tool = 'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm hover:bg-white/10 disabled:opacity-20'
const move = <T,>(a: T[], i: number, d: number) => {
  const b = [...a]
  ;[b[i], b[i + d]] = [b[i + d], b[i]]
  return b
}
const Box = ({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) => (
  <section className="card p-5">
    <h3 className="text-lg font-extrabold text-gold-200">{title}</h3>
    {hint && <p className="mb-3 text-sm text-lilac">{hint}</p>}
    {children}
  </section>
)

export function ScenesEditor({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Box title={`📖 نص القصة (${value.length} مشهد)`} hint="كل مشهد صفحة لوحدها في القصة، والطفل بيقلب بينهم.">
      <ol className="space-y-3">
        {value.map((s, i) => (
          <li key={i} className="rounded-xl bg-night-950/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-lilac">مشهد {i + 1}</span>
              <div className="flex gap-1">
                <button type="button" className={tool} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label={`مشهد ${i + 1} لفوق`}>
                  ▲
                </button>
                <button type="button" className={tool} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label={`مشهد ${i + 1} لتحت`}>
                  ▼
                </button>
                <button type="button" className={`${tool} text-rose-300`} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`مسح مشهد ${i + 1}`}>
                  ✕
                </button>
              </div>
            </div>
            <textarea className="input" rows={3} value={s} aria-label={`نص مشهد ${i + 1}`} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...value, ''])} className="mt-3 rounded-full border border-dashed border-gold-400/60 px-4 py-2 font-bold text-gold-200 hover:bg-gold-400/10">
        + مشهد
      </button>
    </Box>
  )
}

export type StoryQuestion = { q: string; options: string[]; answer: number }

export function QuestionBox({ value, onChange }: { value: StoryQuestion; onChange: (v: StoryQuestion) => void }) {
  return (
    <Box title="❓ سؤال القصة" hint="بيظهر في آخر القصة. علّم على الإجابة الصح.">
      <label className="mb-1 block text-sm font-bold text-lilac" htmlFor="story-q">
        السؤال
      </label>
      <input id="story-q" className="input" value={value.q} onChange={(e) => onChange({ ...value, q: e.target.value })} />
      <ul className="mt-3 space-y-2">
        {value.options.map((o, i) => (
          <li key={i} className={`flex items-center gap-2 rounded-xl p-1 ${value.answer === i ? 'bg-emerald-500/15 ring-1 ring-emerald-400/50' : ''}`}>
            <input type="radio" name="story-answer" checked={value.answer === i} onChange={() => onChange({ ...value, answer: i })} className="h-5 w-5 shrink-0 accent-emerald-400" aria-label={`الإجابة ${i + 1} هي الصح`} />
            <input className="input min-w-0 flex-1" value={o} aria-label={`الإجابة ${i + 1}`} onChange={(e) => onChange({ ...value, options: value.options.map((x, j) => (j === i ? e.target.value : x)) })} />
            <button
              type="button"
              className={`${tool} text-rose-300`}
              disabled={value.options.length <= 2}
              onClick={() => onChange({ ...value, options: value.options.filter((_, j) => j !== i), answer: value.answer === i ? 0 : value.answer > i ? value.answer - 1 : value.answer })}
              aria-label={`مسح الإجابة ${i + 1}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      {value.options.length < 5 && (
        <button type="button" onClick={() => onChange({ ...value, options: [...value.options, ''] })} className="mt-2 text-sm font-bold text-gold-200 hover:underline">
          + إجابة
        </button>
      )}
    </Box>
  )
}

export type StoryActivity = { title: string; lines: string[] }

export function ActivityBox({ value, onChange }: { value: StoryActivity; onChange: (v: StoryActivity) => void }) {
  return (
    <Box title="✂️ النشاط الورقي" hint="نشاط بسيط الطفل يعمله بعد القصة.">
      <label className="mb-1 block text-sm font-bold text-lilac" htmlFor="act-title">
        العنوان
      </label>
      <input id="act-title" className="input" value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} />
      <div className="mt-3 text-sm font-bold text-lilac">الخطوات</div>
      <ul className="mt-1 space-y-2">
        {value.lines.map((l, i) => (
          <li key={i} className="flex items-center gap-2">
            <input className="input min-w-0 flex-1" value={l} aria-label={`خطوة ${i + 1}`} onChange={(e) => onChange({ ...value, lines: value.lines.map((x, j) => (j === i ? e.target.value : x)) })} />
            <button type="button" className={`${tool} text-rose-300`} onClick={() => onChange({ ...value, lines: value.lines.filter((_, j) => j !== i) })} aria-label={`مسح خطوة ${i + 1}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange({ ...value, lines: [...value.lines, ''] })} className="mt-2 text-sm font-bold text-gold-200 hover:underline">
        + خطوة
      </button>
    </Box>
  )
}

export function storyProblems(scenes: string[], q: StoryQuestion, a: StoryActivity): string[] {
  const out: string[] = []
  if (!scenes.length) out.push('لازم مشهد واحد على الأقل')
  scenes.forEach((s, i) => !s.trim() && out.push(`مشهد ${i + 1} فاضي`))
  if (!q.q.trim()) out.push('سؤال القصة فاضي')
  if (q.options.some((o) => !o.trim())) out.push('فيه إجابة فاضية في سؤال القصة')
  if (!a.title.trim()) out.push('عنوان النشاط فاضي')
  return out
}
