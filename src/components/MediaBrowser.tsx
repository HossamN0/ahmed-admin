// تصفّح الملفات: مجلدات، رفع (سحب وإفلات)، معاينة، نسخ المسار، مسح بعد ما نشوف الملف مستخدم فين
import { useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { listFiles, removeFile, signedSong, sizeAr, uploadFile, usage, type Bucket, type Entry } from '../lib/storage'
import { mediaUrl } from '../lib/supabase'
import { ErrorBox, Loading } from './ui'

const tableNames: Record<string, string> = {
  site_blocks: 'نصوص الصفحات',
  content_items: 'كروت الرئيسية',
  categories: 'الأقسام',
  topics: 'المواضيع',
  lessons: 'كروت الدروس',
  topic_items: 'الحروف والأرقام',
  stories: 'القصص',
  fun_sections: 'أقسام Fun',
  fun_categories: 'تصنيفات Fun',
  fun_items: 'عناصر Fun',
  fun_media: 'الأناشيد',
  fun_games: 'الألعاب',
  topic_concepts: 'كروت الشرح',
  topic_activities: 'الدروس التفاعلية',
  topic_words: 'الكلمات',
  plans: 'الخطط',
  badges: 'الأوسمة',
  levels: 'المستويات',
}

export default function MediaBrowser({ bucket, onPick, start = '' }: { bucket: Bucket; onPick?: (path: string) => void; start?: string }) {
  const qc = useQueryClient()
  const [prefix, setPrefix] = useState(start)
  const [filter, setFilter] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [overwrite, setOverwrite] = useState(false)
  const [drag, setDrag] = useState(false)
  const [sel, setSel] = useState<Entry | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const q = useQuery({ queryKey: ['storage', bucket, prefix], queryFn: () => listFiles(bucket, prefix) })
  const parts = prefix ? prefix.split('/') : []

  const upload = async (files: FileList | File[]) => {
    setErr(null)
    const done: string[] = []
    try {
      for (const [i, f] of [...files].entries()) {
        setBusy(`بيرفع ${i + 1} من ${files.length}: ${f.name}`)
        done.push(await uploadFile(bucket, prefix, f, overwrite))
      }
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(null)
      await qc.invalidateQueries({ queryKey: ['storage', bucket] })
      if (done.length === 1 && onPick) onPick(done[0])
    }
  }
  const newFolder = () => {
    const n = prompt('اسم المجلد (حروف إنجليزي صغيرة وأرقام وشَرطة):')?.trim().toLowerCase()
    if (!n) return
    if (!/^[a-z0-9-]+$/.test(n)) return setErr('اسم المجلد لازم يكون حروف إنجليزي صغيرة وأرقام وشَرطة')
    setPrefix(prefix ? `${prefix}/${n}` : n)
  }
  const list = (q.data ?? []).filter((e) => !filter || e.name.includes(filter.toLowerCase()))

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        if (e.dataTransfer.files.length) void upload(e.dataTransfer.files)
      }}
      className={`rounded-2xl transition ${drag ? 'ring-2 ring-gold-400' : ''}`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <nav aria-label="المجلد" className="flex flex-wrap items-center gap-1 font-bold">
          <button type="button" onClick={() => setPrefix('')} className="rounded-lg px-2 py-1 hover:bg-white/10">
            📁 {bucket === 'media' ? 'الصور' : 'الأناشيد'}
          </button>
          {parts.map((p, i) => (
            <span key={i} className="flex items-center gap-1">
              <span aria-hidden className="text-lilac">‹</span>
              <button type="button" onClick={() => setPrefix(parts.slice(0, i + 1).join('/'))} className="rounded-lg px-2 py-1 hover:bg-white/10" dir="ltr">
                {p}
              </button>
            </span>
          ))}
        </nav>
        <div className="ms-auto flex flex-wrap items-center gap-2">
          <input className="input !w-40 py-1.5" placeholder="دوّر بالاسم" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="دوّر بالاسم" />
          {bucket === 'media' && (
            <button type="button" onClick={newFolder} className="rounded-full border border-white/20 px-4 py-1.5 font-bold">
              + مجلد
            </button>
          )}
          <label className="flex items-center gap-1 text-sm font-bold" title="لو فيه ملف بنفس الاسم، يتبدل بالجديد">
            <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} className="accent-gold-400" /> استبدال
          </label>
          <button type="button" onClick={() => input.current?.click()} disabled={!!busy} className="btn-gold rounded-full px-5 py-1.5 font-extrabold disabled:opacity-50">
            ⬆️ رفع {bucket === 'media' ? 'صور' : 'mp3'}
          </button>
          <input
            ref={input}
            type="file"
            hidden
            multiple
            accept={bucket === 'media' ? 'image/png,image/jpeg,image/webp' : 'audio/mpeg,.mp3'}
            aria-label="اختار ملفات للرفع"
            onChange={(e) => {
              if (e.target.files?.length) void upload(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
      </div>
      <p className="mb-3 text-xs text-gold-200/80">💡 اسحب الملفات وارميها هنا. {bucket === 'media' ? 'الصور بتتصغّر وتتحوّل webp لوحدها عشان الموقع يفضل سريع.' : 'ملفات mp3 بس، لحد ٢٠ ميجا.'}</p>
      {busy && (
        <p role="status" className="mb-3 rounded-xl bg-gold-400/10 p-3 font-bold text-gold-200">
          ⏳ {busy}
        </p>
      )}
      {err && (
        <div className="mb-3">
          <ErrorBox message={err} />
        </div>
      )}
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <p className="card p-8 text-center text-lilac">{prefix && !q.data?.length ? 'مجلد جديد فاضي — ارفع فيه صور عشان يتحفظ' : 'مفيش ملفات هنا'}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {list.map((e) => (
            <li key={e.path}>
              {e.folder ? (
                <button type="button" onClick={() => setPrefix(e.path)} className="card flex h-full w-full flex-col items-center justify-center gap-1 p-4 hover:ring-1 hover:ring-gold-400/50">
                  <span className="text-4xl">📁</span>
                  <span className="truncate font-bold" dir="ltr">
                    {e.name}
                  </span>
                </button>
              ) : (
                <button type="button" onClick={() => (onPick ? onPick(e.path) : setSel(e))} className={`card w-full overflow-hidden text-start hover:ring-1 hover:ring-gold-400/50 ${sel?.path === e.path ? 'ring-2 ring-gold-400' : ''}`} title={e.path}>
                  <div className="grid aspect-square place-items-center bg-night-950">
                    {bucket === 'media' ? <img src={mediaUrl(e.path) + (e.updated ? `?v=${Date.parse(e.updated)}` : '')} alt="" loading="lazy" className="h-full w-full object-contain" /> : <span className="text-5xl">🎵</span>}
                  </div>
                  <div className="p-2">
                    <div className="truncate text-sm font-bold" dir="ltr">
                      {e.name}
                    </div>
                    <div className="text-xs text-lilac">{sizeAr(e.size)}</div>
                  </div>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {sel && !onPick && <Details bucket={bucket} e={sel} onClose={() => setSel(null)} onDeleted={() => qc.invalidateQueries({ queryKey: ['storage', bucket] })} />}
    </div>
  )
}

function Details({ bucket, e, onClose, onDeleted }: { bucket: Bucket; e: Entry; onClose: () => void; onDeleted: () => void }) {
  const used = useQuery({ queryKey: ['usage', e.path], queryFn: () => usage(e.path) })
  const audio = useQuery({ queryKey: ['signed', e.path], queryFn: () => signedSong(e.path), enabled: bucket === 'songs' })
  const [copied, setCopied] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const del = async () => {
    const n = used.data?.length ?? 0
    if (!confirm(n ? `الملف ده مستخدم في ${n} مكان، ولو اتمسح الصورة هتختفي من الموقع. متأكد؟` : 'متأكد إنك عايز تمسح الملف؟')) return
    setDeleting(true)
    try {
      await removeFile(bucket, e.path)
      onDeleted()
      onClose()
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setDeleting(false)
    }
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(x) => x.target === x.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={e.name} className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <h2 className="break-all text-lg font-extrabold text-gold-200" dir="ltr">
            {e.name}
          </h2>
          <button type="button" onClick={onClose} aria-label="قفل" className="text-xl">
            ✕
          </button>
        </div>
        {bucket === 'media' ? <img src={mediaUrl(e.path)} alt="" className="mx-auto max-h-72 rounded-xl bg-night-950 object-contain" /> : audio.data ? <audio controls src={audio.data} className="w-full" /> : <Loading label="بنجهّز الصوت…" />}
        <div className="mt-4 flex items-center gap-2">
          <code className="min-w-0 flex-1 truncate rounded-lg bg-night-950 px-3 py-2 text-sm" dir="ltr">
            {e.path}
          </code>
          <button
            type="button"
            className="rounded-full border border-white/20 px-4 py-2 font-bold"
            onClick={async () => {
              await navigator.clipboard?.writeText(e.path).catch(() => {})
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            }}
          >
            {copied ? '✓ اتنسخ' : 'نسخ المسار'}
          </button>
        </div>
        <p className="mt-2 text-sm text-lilac">
          {sizeAr(e.size)} {e.updated && `• ${new Date(e.updated).toLocaleDateString('ar-EG')}`}
        </p>
        <div className="mt-4 rounded-xl bg-night-950/60 p-3">
          <div className="mb-1 font-bold">مستخدم فين؟</div>
          {used.isLoading ? (
            <span className="text-lilac">بندوّر…</span>
          ) : used.error ? (
            <span className="text-rose-300">{used.error.message}</span>
          ) : used.data!.length ? (
            <ul className="list-inside list-disc text-sm text-lilac">
              {used.data!.map((u, i) => (
                <li key={i}>
                  {tableNames[u.table_name] ?? u.table_name} <span dir="ltr">({u.row_key})</span>
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-sm text-emerald-300">مش مستخدم في أي مكان</span>
          )}
        </div>
        {err && (
          <div className="mt-3">
            <ErrorBox message={err} />
          </div>
        )}
        <button type="button" onClick={del} disabled={deleting || used.isLoading} className="mt-4 rounded-full bg-rose-500/80 px-5 py-2 font-bold text-white disabled:opacity-50">
          {deleting ? 'بيمسح…' : 'مسح الملف'}
        </button>
      </div>
    </div>
  )
}

// نافذة اختيار ملف (بتتفتح من خانة صورة أو ملف صوت)
export function MediaPicker({ bucket, current, onPick, onClose }: { bucket: Bucket; current?: string | null; onPick: (p: string) => void; onClose: () => void }) {
  const start = current?.includes('/') ? current.slice(0, current.lastIndexOf('/')) : ''
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={(x) => x.target === x.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="اختار ملف" className="card max-h-[90vh] w-full max-w-5xl overflow-y-auto p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-gold-200">اختار {bucket === 'media' ? 'صورة' : 'ملف صوت'} أو ارفع جديد</h2>
          <button type="button" onClick={onClose} aria-label="قفل" className="text-xl">
            ✕
          </button>
        </div>
        <MediaBrowser
          bucket={bucket}
          start={start}
          onPick={(p) => {
            onPick(p)
            onClose()
          }}
        />
      </div>
    </div>
  )
}
