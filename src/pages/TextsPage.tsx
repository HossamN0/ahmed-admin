import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import JsonForm, { type Json } from '../components/form/JsonForm'
import { ErrorBox, Loading, PageHeader } from '../components/ui'
import { SaveBar, SiteLink, useUnsavedWarning } from '../components/Editor'

// كل مجموعة نصوص = صفحة في الموقع
const blocks: Record<string, { name: string; icon: string; page?: string; labels?: Record<string, string> }> = {
  home: { name: 'الصفحة الرئيسية', icon: '🏠', page: '/' },
  learn: { name: 'صفحة Learn', icon: '🎓', page: '/learn' },
  fun: { name: 'صفحة Fun', icon: '🤩', page: '/fun' },
  activities: { name: 'الأنشطة', icon: '🧩', page: '/activities' },
  stars: { name: 'نجومي', icon: '⭐', page: '/stars' },
  search: { name: 'البحث', icon: '🔍', page: '/search' },
  subscribe: { name: 'الاشتراك والدفع', icon: '💳', page: '/subscribe' },
  auth: { name: 'الدخول والتسجيل', icon: '🔐', page: '/login' },
  account: { name: 'حسابي', icon: '👤', page: '/account' },
  kids: { name: 'اختيار الطفل وإضافة طفل', icon: '🧒', page: '/kids', labels: { title: 'العنوان', subtitle: 'السطر اللي تحت العنوان', first_title: 'عنوان أول مرة (مفيش أطفال)', first_body: 'كلام أول مرة', add: 'زرار إضافة طفل', add_title: 'عنوان فورم الإضافة', edit_title: 'عنوان فورم التعديل', name_label: 'خانة الاسم', age_label: 'خانة العمر', avatar_label: 'عنوان الأشكال', color_label: 'عنوان الألوان', save: 'زرار الحفظ', cancel: 'زرار الإلغاء', limit_note: 'ملاحظة الحد ({n} = العدد)', parent_link: 'لينك منطقة ولي الأمر', stars: 'كلمة نجمة', switch: 'غيّر الطفل', avatars: 'الأشكال (إيموجي)', colors: 'الألوان' } },
  legal: { name: 'الشروط والخصوصية (الكلام الثابت)', icon: '⚖️', page: '/terms' },
  nav: { name: 'القايمة اللي فوق والشريط اللي تحت', icon: '🧭', page: '/', labels: { header: 'لينكات القايمة اللي فوق', bottom: 'أزرار الشريط اللي تحت (موبايل)', register: 'زرار "سجّل الآن"', back: 'زرار الرجوع', account: 'لينك حسابي', logout: 'زرار الخروج' } },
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

  useUnsavedWarning(dirty)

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
      <SaveBar
        title={`${meta?.icon ?? ''} ${meta?.name ?? row.key}`}
        dirty={dirty}
        pending={save.isPending}
        saved={saved}
        onRevert={() => setDraft(row.value)}
        onSave={() => save.mutate()}
        extra={<SiteLink path={meta?.page} />}
      />
      {save.error && (
        <div className="mb-4">
          <ErrorBox message={save.error.message} />
        </div>
      )}
      <JsonForm value={draft} onChange={setDraft} labels={meta?.labels} />
    </section>
  )
}
