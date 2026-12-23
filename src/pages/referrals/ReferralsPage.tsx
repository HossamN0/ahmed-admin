import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { db, useRow } from '../../lib/db'
import { RecordEditor, SiteLink } from '../../components/Editor'
import type { FieldDef } from '../../components/form/Fields'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'

type Item = { id: number; created_at: string; code: string; friend_days: number; inviter_days: number; inviter_id: string | null; inviter_email: string | null; friend_id: string; friend_email: string }
type Data = { total: number; week: number; inviters: number; top: { id: string; email: string; friends: number }[]; items: Item[] }

const fields: FieldDef[] = [
  { k: 'enabled', label: 'الدعوات شغالة', type: 'bool' },
  { k: 'friend_days', label: 'أيام ببلاش للصاحب الجديد', type: 'number', required: true, hint: 'من ٠ لـ ٦٠' },
  { k: 'inviter_days', label: 'أيام ببلاش لولي الأمر اللي دعا', type: 'number', required: true, hint: 'من ٠ لـ ٦٠' },
  { k: 'max_rewards', label: 'أقصى عدد دعوات بجوايز لكل حساب', type: 'number', required: true, hint: 'بعد كده صحابه بياخدوا الهدية وهو لأ (علشان محدش يعمل حسابات وهمية)' },
  { k: 'window_days', label: 'الصاحب لازم يستخدم الدعوة خلال كام يوم من تسجيله', type: 'number', required: true },
]
const dt = (d: string) => new Date(d).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function ReferralsPage() {
  const s = useRow('referral_settings', 'id', 1)
  const q = useQuery({
    queryKey: ['referrals', 'admin'],
    queryFn: async () => {
      const { data, error } = await db.rpc('admin_referrals', { p_limit: 200 })
      if (error) throw new Error(error.message)
      return data as Data
    },
  })
  return (
    <>
      <PageHeader title="🎁 ادعي صاحبك" desc="كل ولي أمر ليه لينك دعوة. لما صاحبه يسجّل بيه ويأكّد إيميله، الاتنين بياخدوا أيام ببلاش بتتزوّد على اشتراكهم." actions={<SiteLink path="/parent/invite" />} />
      {s.isLoading ? <Loading /> : s.error ? <ErrorBox message={s.error.message} /> : s.data && <RecordEditor table="referral_settings" pk="id" row={s.data} fields={fields} title="⚙️ الإعدادات" />}

      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : (
        q.data && (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ['كل الدعوات', q.data.total, '🎁'],
                ['آخر ٧ أيام', q.data.week, '📅'],
                ['أولياء أمور دعوا حد', q.data.inviters, '👨‍👩‍👧'],
              ].map(([l, n, i]) => (
                <div key={String(l)} className="card flex items-center gap-3 p-4">
                  <span className="text-3xl">{i}</span>
                  <div>
                    <div className="text-2xl font-extrabold text-gold-200">{ar(Number(n))}</div>
                    <div className="text-sm text-lilac">{l}</div>
                  </div>
                </div>
              ))}
            </div>
            {q.data.top.length > 0 && (
              <section className="card mt-4 p-4">
                <h2 className="mb-2 font-extrabold text-gold-200">🏆 أكتر ناس دعوا</h2>
                <ol className="space-y-1">
                  {q.data.top.map((t, i) => (
                    <li key={t.id} className="flex items-center justify-between gap-2">
                      <Link to={`/users/${t.id}`} className="truncate hover:underline" dir="ltr">
                        {ar(i + 1)}. {t.email}
                      </Link>
                      <Badge>{ar(t.friends)} صحاب</Badge>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            <section className="mt-4">
              <h2 className="mb-2 text-xl font-extrabold">آخر الدعوات</h2>
              {!q.data.items.length ? (
                <p className="card p-8 text-center text-lilac">لسه محدش سجّل بدعوة</p>
              ) : (
                <div className="card overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-lilac">
                      <tr className="text-right">
                        <th className="p-3">الصاحب الجديد</th>
                        <th className="p-3">دعاه</th>
                        <th className="p-3">الأيام (صاحب / داعي)</th>
                        <th className="p-3">إمتى</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.data.items.map((r) => (
                        <tr key={r.id} className="border-t border-white/5" data-ref-row>
                          <td className="p-3" dir="ltr">
                            <Link to={`/users/${r.friend_id}`} className="hover:underline">{r.friend_email}</Link>
                          </td>
                          <td className="p-3" dir="ltr">
                            {r.inviter_id ? <Link to={`/users/${r.inviter_id}`} className="hover:underline">{r.inviter_email}</Link> : '—'} <span className="text-lilac">({r.code})</span>
                          </td>
                          <td className="p-3">
                            {ar(r.friend_days)} / {r.inviter_days ? ar(r.inviter_days) : <Badge tone="gray">وصل للحد</Badge>}
                          </td>
                          <td className="p-3 text-lilac">{dt(r.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )
      )}
    </>
  )
}
