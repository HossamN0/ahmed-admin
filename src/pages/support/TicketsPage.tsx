import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { db, updateRow } from '../../lib/db'
import { Badge, ErrorBox, Loading, PageHeader, ar } from '../../components/ui'

type Ticket = { id: string; user_id: string | null; name: string; email: string; topic: string; message: string; status: 'open' | 'closed'; admin_note: string; created_at: string; updated_at: string }
const dt = (d: string) => new Date(d).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// صندوق رسايل الدعم: المفتوحة الأول، والرد بيظهر لولي الأمر في صفحة الدعم
export default function TicketsPage() {
  const [sp, setSp] = useSearchParams()
  const status = sp.get('s') ?? 'open'
  const [text, setText] = useState('')
  const q = useQuery({
    queryKey: ['support_tickets', 'list', status],
    queryFn: async () => {
      let r = db.from('support_tickets').select('*').order('created_at', { ascending: false }).limit(300)
      if (status !== 'all') r = r.eq('status', status)
      const { data, error } = await r
      if (error) throw new Error(error.message)
      return data as Ticket[]
    },
  })
  const needle = text.trim().toLowerCase()
  const rows = (q.data ?? []).filter((t) => !needle || [t.name, t.email, t.topic, t.message].some((x) => x.toLowerCase().includes(needle)))
  return (
    <>
      <PageHeader title="💬 رسايل الدعم" desc="الرسايل اللي جاية من صفحة الدعم. ردّك بيظهر لولي الأمر في صفحة الدعم تحت «رسايلي»، وتقدر ترد عليه بالإيميل كمان." />
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="الحالة">
        {[
          ['open', '📬 مفتوحة'],
          ['closed', '✅ اتقفلت'],
          ['all', 'الكل'],
        ].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={status === k} onClick={() => setSp((p) => (p.set('s', k), p), { replace: true })} className={`rounded-full px-4 py-1.5 text-sm font-bold ${status === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      <input className="input mb-4" type="search" placeholder="🔍 دوّر بالاسم أو الإيميل أو الكلام" value={text} onChange={(e) => setText(e.target.value)} aria-label="بحث" />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : !rows.length ? (
        <p className="card p-8 text-center text-lilac">{status === 'open' ? '🎉 مفيش رسايل مستنية رد' : 'مفيش رسايل هنا'}</p>
      ) : (
        <>
          <p className="mb-2 text-sm text-lilac">{ar(rows.length)} رسالة</p>
          <ul className="space-y-3">
            {rows.map((t) => (
              <TicketCard key={t.id + t.updated_at} t={t} />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function TicketCard({ t }: { t: Ticket }) {
  const qc = useQueryClient()
  const [note, setNote] = useState(t.admin_note)
  const [open, setOpen] = useState(t.status === 'open')
  const save = useMutation({
    mutationFn: (patch: Partial<Ticket>) => updateRow('support_tickets', 'id', t.id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['support_tickets'] }),
  })
  const mail = `mailto:${t.email}?subject=${encodeURIComponent('ردّ فانوس: ' + t.topic)}&body=${encodeURIComponent(note ? note : '')}`
  return (
    <li className="card p-4" data-ticket={t.id}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full flex-wrap items-center gap-2 text-start">
        <Badge tone={t.status === 'open' ? 'gold' : 'green'}>{t.status === 'open' ? 'مفتوحة' : 'اتقفلت'}</Badge>
        <Badge tone="blue">{t.topic}</Badge>
        <b className="flex-1">{t.name}</b>
        <span className="text-xs text-lilac">{dt(t.created_at)}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          <div className="text-sm text-lilac" dir="ltr">
            <span className="text-start">{t.email}</span>
            {t.user_id && (
              <Link to={`/users/${t.user_id}`} className="ms-3 font-bold text-gold-200 underline" dir="rtl">
                فتح الحساب
              </Link>
            )}
          </div>
          <p className="whitespace-pre-wrap rounded-xl bg-night-950/60 p-3 leading-7">{t.message}</p>
          <label className="block">
            <span className="mb-1 block text-sm font-bold">ردّك (بيظهر لولي الأمر في صفحة الدعم)</span>
            <textarea className="input min-h-24" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {save.error && <ErrorBox message={save.error.message} />}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={save.isPending} onClick={() => save.mutate({ admin_note: note.trim(), status: 'closed' })} className="btn-gold rounded-full px-5 py-2 font-bold disabled:opacity-50">
              {save.isPending ? 'بيحفظ…' : 'احفظ الرد واقفلها'}
            </button>
            {note !== t.admin_note && (
              <button type="button" disabled={save.isPending} onClick={() => save.mutate({ admin_note: note.trim() })} className="rounded-full border border-white/20 px-4 py-2 font-bold">
                احفظ الرد بس
              </button>
            )}
            {t.status === 'closed' && (
              <button type="button" disabled={save.isPending} onClick={() => save.mutate({ status: 'open' })} className="rounded-full border border-white/20 px-4 py-2 font-bold">
                افتحها تاني
              </button>
            )}
            <a href={mail} className="rounded-full border border-white/20 px-4 py-2 font-bold">
              ✉️ رد بالإيميل
            </a>
          </div>
        </div>
      )}
    </li>
  )
}
