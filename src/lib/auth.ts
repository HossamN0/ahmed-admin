// دخول الأدمن: إيميل وكلمة مرور، وبعدين بنتأكد من قاعدة البيانات إنه أدمن فعلًا
import { useSyncExternalStore } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

let session: Session | null = null
let ready = false
const listeners = new Set<() => void>()
supabase.auth.onAuthStateChange((_e, s) => {
  session = s
  ready = true
  listeners.forEach((l) => l())
})
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))

export function useSession() {
  const s = useSyncExternalStore(subscribe, () => session)
  const r = useSyncExternalStore(subscribe, () => ready)
  return { session: s, ready: r }
}

// الدور بيتحدد من قاعدة البيانات (is_admin) — ده اللي بيحمي البيانات فعلًا
export function useIsAdmin(userId: string | undefined) {
  return useQuery({
    queryKey: ['is-admin', userId],
    enabled: !!userId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_admin')
      if (error) throw new Error(error.message)
      return Boolean(data)
    },
  })
}

export async function login(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (!error) return null
  if (error.code === 'invalid_credentials') return 'الإيميل أو كلمة المرور مش صح'
  if (/fetch|network/i.test(error.message)) return 'مفيش اتصال بالسيرفر'
  return 'حصلت مشكلة، جرّب تاني'
}

export const logout = () => supabase.auth.signOut()
