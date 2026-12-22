// الاتصال بنفس قاعدة بيانات الموقع — البيانات من .env.local (شوف .env.example)
// مهم: المفتاح هنا هو الـ publishable key بس. الصلاحيات كلها متحكّم فيها من قاعدة البيانات (دور الأدمن).
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabaseConfigured = Boolean(url && key)

export const supabase = createClient<Database>(url ?? 'http://localhost', key ?? 'missing-key', {
  // مفتاح جلسة مختلف عن الموقع عشان دخول الأدمن ميتلخبطش مع حساب ولي أمر على نفس الجهاز
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fanous-admin-auth' },
  db: { retry: false },
})

export const mediaUrl = (path?: string | null) => (path ? (/^https?:\/\//.test(path) ? path : `${url}/storage/v1/object/public/media/${path}`) : undefined)
