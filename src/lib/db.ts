// أدوات عامة للتعامل مع جداول المحتوى (قراية، حفظ، إضافة، مسح، ترتيب)
// الحماية الحقيقية في قاعدة البيانات (is_admin)، هنا بس تسهيل.
import type { SupabaseClient } from '@supabase/supabase-js'
import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'

// نسخة من غير أنواع عشان نقدر نشتغل على أي جدول بنفس الكود
export const db = supabase as unknown as SupabaseClient
export type Row = Record<string, unknown>
export type Id = string | number

type PgError = { code?: string; message: string; details?: string | null }

// رسائل الأخطاء بالعربي
export function arError(e: PgError): Error {
  const msg =
    {
      '23505': 'الاسم المختصر ده موجود قبل كده، اختار اسم تاني',
      '23514': 'فيه قيمة مش مسموحة في خانة من الخانات',
      '23502': 'فيه خانة مطلوبة فاضية',
      '23503': 'العنصر ده مربوط بحاجة تانية',
      '42501': 'مفيش صلاحية (لازم حساب أدمن)',
      '22P02': 'فيه قيمة مكتوبة بشكل غلط',
    }[e.code ?? ''] ?? e.message
  return new Error(msg)
}

const must = <T,>(r: { data: unknown; error: PgError | null }): T => {
  if (r.error) throw arError(r.error)
  return r.data as T
}

export function useRows(table: string, opts: { eq?: Record<string, Id>; select?: string; order?: string | null } = {}) {
  const { eq = {}, select = '*', order = 'sort' } = opts
  return useQuery({
    queryKey: [table, 'list', eq, select],
    queryFn: async () => {
      let q = db.from(table).select(select)
      for (const [k, v] of Object.entries(eq)) q = q.eq(k, v)
      if (order) q = q.order(order)
      return must<Row[]>(await q)
    },
  })
}

export function useRow(table: string, pk: string, id: Id | undefined, select = '*') {
  return useQuery({
    queryKey: [table, 'one', id, select],
    enabled: id !== undefined,
    queryFn: async () => must<Row | null>(await db.from(table).select(select).eq(pk, id!).maybeSingle()),
  })
}

export async function updateRow(table: string, pk: string, id: Id, patch: Row) {
  const data = must<Row[]>(await db.from(table).update(patch).eq(pk, id).select(pk))
  if (!data.length) throw new Error('مفيش صلاحية للتعديل، أو العنصر اتمسح')
}

export async function insertRow(table: string, row: Row) {
  return must<Row>(await db.from(table).insert(row).select().single())
}

export async function deleteRow(table: string, pk: string, id: Id) {
  const data = must<Row[]>(await db.from(table).delete().eq(pk, id).select(pk))
  if (!data.length) throw new Error('مفيش صلاحية للمسح، أو العنصر اتمسح قبل كده')
}

// بيكتب sort = الترتيب الجديد لكل العناصر اللي اتغيّر مكانها
export async function reorder(table: string, pk: string, rows: Row[]) {
  const changed = rows.map((r, i) => ({ id: r[pk] as Id, sort: i, old: r.sort })).filter((x) => x.old !== x.sort)
  await Promise.all(changed.map((x) => updateRow(table, pk, x.id, { sort: x.sort })))
}

// الترتيب اللي بعد آخر عنصر
export const nextSort = (rows: Row[] | undefined) => (rows?.length ? Math.max(...rows.map((r) => Number(r.sort) || 0)) + 1 : 0)

export const slugOk = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
