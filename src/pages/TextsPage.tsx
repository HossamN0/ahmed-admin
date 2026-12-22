import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import JsonForm, { type Json } from '../components/form/JsonForm'
import { ErrorBox, Loading, PageHeader } from '../components/ui'

const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '')

// كل مجموعة نصوص = صفحة في الموقع
const blocks: Record<string, { name: string; icon: string; page?: string }> = {
  home: { name: 'الصفحة الرئيسية', icon: '🏠', page: '/' },
  learn: { name: 'صفحة Learn', icon: '🎓', page: '/learn' },
  fun: { name: 'صفحة Fun', icon: '🤩', page: '/fun' },
  activities: { name: 'الأنشطة', icon: '🧩', page: '/activities' },
  stars: { name: 'نجومي', icon: '⭐', page: '/stars' },
  search: { name: 'البحث', icon: '🔍', page: '/search' },
  subscribe: { name: 'الاشتراك والدفع', icon: '💳', page: '/subscribe' },
  auth: { name: 'الدخول والتسجيل', icon: '🔐', page: '/login' },
  account: { name: 'حسابي', icon: '👤', page: '/account' },
  legal: { name: 'الشروط والخصوصية (الكلام الثابت)', icon: '⚖️', page: '/terms' },
}

type Row = { key: string; value: Json }

const useBlocks = () =>
  useQuery({
    queryKey: ['site_blocks'],
    queryFn: async () => {
      const { data, error } = await supabase.from('site_blocks').select('key, value')
      if (error) throw new Error(error.message)
      const order = Object.keys(blocks)
      return (data as Row[]).sort((a, b) => (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99))
    },
  })

export default function TextsPage() {
  const { key } = useParams()
  const q = useBlocks()
  return (
    <>
      <PageHeader title="📝 نصوص الصفحات" desc="كل العناوين والجمل اللي في صفحات الموقع. اختار صفحة وعدّل وبعدين احفظ." />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="صفحات الموقع" className="card h-fit p-2">
            {q.data!.map((r) => {
              const b = blocks[r.key]
              return (
                <Link
                  key={r.key}
                  to={`/texts/${r.key}`}
                  aria-current={key === r.key ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 font-bold transition ${key === r.key ? 'btn-gold' : 'hover:bg-white/5'}`}
                >
                  <span aria-hidden>{b?.icon ?? '📄'}</span>
                  {b?.name ?? r.key}
                </Link>
              )
            })}
          </nav>
          {key ? (
            (() => {
              const row = q.data!.find((r) => r.key === key)
              return row ? <Editor key={row.key} row={row} /> : <ErrorBox message="مفيش صفحة بالاسم ده" />
            })()
          ) : (
            <div className="card grid place-items-center p-10 text-center text-lilac">← اختار صفحة من القايمة عشان تعدّل نصوصها</div>
          )}
        </div>
      )}
    </>
  )
}

function Editor({ row }: { row: Row }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState<Json>(row.value)
  const [saved, setSaved] = useState(false)
  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(row.value), [draft, row.value])
  const meta = blocks[row.key]

  // تحذير لو قفل الصفحة من غير ما يحفظ
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const save = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.from('site_blocks').update({ value: draft as never }).eq('key', row.key).select('key')
      if (error) throw new Error(error.message)
      if (!data.length) throw new Error('مفيش صلاحية للتعديل')
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['site_blocks'] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    },
  })

  return (
    <section className="min-w-0">
      <div className="card sticky top-[3.25rem] z-10 mb-4 flex flex-wrap items-center justify-between gap-3 p-3 md:top-2">
        <h2 className="text-xl font-extrabold">
          {meta?.icon} {meta?.name ?? row.key}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {SITE && meta?.page && (
            <a href={SITE + meta.page} target="_blank" rel="noreferrer" className="rounded-full px-3 py-1.5 text-sm font-bold text-gold-200 hover:bg-white/5">
              ↗ شوفها في الموقع
            </a>
          )}
          {saved && <span role="status" className="font-bold text-emerald-300">✓ اتحفظ</span>}
          {dirty && !save.isPending && <span className="text-sm font-bold text-gold-300">فيه تعديلات مش محفوظة</span>}
          <button type="button" disabled={!dirty || save.isPending} onClick={() => setDraft(row.value)} className="rounded-full border border-white/20 px-4 py-1.5 font-bold disabled:opacity-40">
            تراجع
          </button>
          <button type="button" disabled={!dirty || save.isPending} onClick={() => save.mutate()} className="btn-gold rounded-full px-6 py-1.5 font-extrabold disabled:opacity-40">
            {save.isPending ? 'بيحفظ…' : 'حفظ'}
          </button>
        </div>
      </div>
      {save.error && (
        <div className="mb-4">
          <ErrorBox message={save.error.message} />
        </div>
      )}
      <JsonForm value={draft} onChange={setDraft} />
    </section>
  )
}
