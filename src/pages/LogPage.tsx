import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { ErrorBox, Loading, PageHeader } from '../components/ui'

const tables: Record<string, string> = {
  site_blocks: 'نصوص الصفحات', content_items: 'كروت الرئيسية', categories: 'الأقسام', topics: 'المواضيع', lessons: 'كروت الدروس',
  topic_items: 'الحروف والأرقام', count_nouns: 'أسماء العدّ', stories: 'القصص', story_scenes: 'نص القصص', plans: 'الخطط',
  fun_sections: 'أقسام Fun', fun_categories: 'تصنيفات Fun', fun_items: 'عناصر Fun', fun_media: 'صوت الأناشيد', fun_episodes: 'حلقات الكرتون',
  fun_episode_scenes: 'مشاهد الحلقات', fun_games: 'إعدادات الألعاب', game_challenges: 'تحدي اليوم', topic_concepts: 'كروت الشرح',
  topic_activities: 'الدروس التفاعلية', topic_activity_content: 'أسئلة الدروس', topic_words: 'الكلمات', levels: 'المستويات', badges: 'الأوسمة',
  legal_pages: 'الشروط والخصوصية', profiles: 'بيانات ولي أمر', subscriptions: 'اشتراك', 'auth.users': 'حساب ولي أمر', admins: 'صلاحية أدمن',
}
const actions: Record<string, [string, string]> = { insert: ['أضاف', 'text-emerald-300'], update: ['عدّل', 'text-sky-300'], delete: ['مسح', 'text-rose-300'] }

export default function LogPage() {
  const q = useQuery({
    queryKey: ['admin_log'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_recent_log', { p_limit: 200 })
      if (error) throw new Error(error.message)
      return data
    },
  })
  return (
    <>
      <PageHeader title="📜 سجل التعديلات" desc="آخر ٢٠٠ تعديل اتعمل من لوحة التحكم: مين، عمل إيه، وإمتى." />
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
      ) : !q.data!.length ? (
        <p className="card p-8 text-center text-lilac">لسه مفيش تعديلات</p>
      ) : (
        <ul className="card divide-y divide-white/5">
          {q.data!.map((r) => {
            const [verb, cls] = actions[r.action] ?? [r.action, '']
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 text-sm">
                <span className="w-40 shrink-0 text-lilac">{new Date(r.at).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                <span className="font-bold" dir="ltr">
                  {r.admin_email ?? '—'}
                </span>
                <span className={`font-extrabold ${cls}`}>{verb}</span>
                <span>{tables[r.table_name] ?? r.table_name}</span>
                {r.row_key && (
                  <code className="rounded bg-night-950 px-2 text-xs text-lilac" dir="ltr">
                    {r.row_key}
                  </code>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
