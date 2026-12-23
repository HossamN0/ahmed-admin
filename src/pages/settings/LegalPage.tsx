import { Link, useSearchParams } from 'react-router-dom'
import { useRow } from '../../lib/db'
import { RecordEditor } from '../../components/Editor'
import { ErrorBox, Loading, PageHeader } from '../../components/ui'
import { legalFields } from '../../schemas/settings'

const pages = [
  ['terms', '📜 الشروط والأحكام'],
  ['privacy', '🔒 سياسة الخصوصية'],
  ['refund', '💸 الاسترداد والإلغاء'],
] as const

export default function LegalPage() {
  const [sp, setSp] = useSearchParams()
  const slug = sp.get('p') === 'privacy' ? 'privacy' : sp.get('p') === 'refund' ? 'refund' : 'terms'
  const q = useRow('legal_pages', 'slug', slug)
  return (
    <>
      <PageHeader title="⚖️ الشروط والخصوصية" desc="الصفحتين القانونيتين في الموقع. كل صفحة ليها مقدمة وبنود، وتقدر تضيف بند أو ترتّبه أو تمسحه." />
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {pages.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={slug === k} onClick={() => setSp({ p: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${slug === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      <p className="mb-4 rounded-xl bg-gold-400/10 p-3 text-sm text-gold-100">
        ⚠️ النصوص دي لازم يراجعها محامي قبل الإطلاق. إيميل التواصل اللي بيظهر في آخر الصفحتين بيتعدّل من{' '}
        <Link to="/texts" className="font-bold underline">
          نصوص الصفحات
        </Link>{' '}
        ← "الشروط والخصوصية (الكلام الثابت)".
      </p>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : !q.data ? (
        <ErrorBox message="الصفحة مش موجودة" />
      ) : (
        <RecordEditor key={slug} table="legal_pages" pk="slug" row={q.data} fields={legalFields} title={String(q.data.title)} sitePath={`/${slug}`} />
      )}
    </>
  )
}
