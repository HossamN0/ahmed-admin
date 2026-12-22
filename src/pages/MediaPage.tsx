import { useSearchParams } from 'react-router-dom'
import MediaBrowser from '../components/MediaBrowser'
import { PageHeader } from '../components/ui'

export default function MediaPage() {
  const [sp, setSp] = useSearchParams()
  const bucket = sp.get('b') === 'songs' ? 'songs' : 'media'
  return (
    <>
      <PageHeader title="🖼️ الصور والصوت" desc="كل ملفات الموقع. ارفع، اتفرج، انسخ المسار، أو امسح الملفات اللي مش مستخدمة." />
      <div role="tablist" className="mb-5 flex gap-2">
        {[
          ['media', '🖼️ الصور'],
          ['songs', '🎵 ملفات الأناشيد'],
        ].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={bucket === k} onClick={() => setSp({ b: k }, { replace: true })} className={`rounded-full px-5 py-2 font-bold ${bucket === k ? 'btn-gold' : 'bg-white/5 hover:bg-white/10'}`}>
            {l}
          </button>
        ))}
      </div>
      <MediaBrowser key={bucket} bucket={bucket} />
    </>
  )
}
