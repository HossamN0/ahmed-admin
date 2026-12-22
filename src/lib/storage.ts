// الملفات: الصور في باكت media (عام)، والأناشيد في باكت songs (للمشتركين)
import { supabase } from './supabase'

export type Bucket = 'media' | 'songs'
export type Entry = { name: string; path: string; folder: boolean; size?: number; updated?: string; type?: string }

export async function listFiles(bucket: Bucket, prefix: string): Promise<Entry[]> {
  const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 1000, sortBy: { column: 'name', order: 'asc' } })
  if (error) throw new Error(error.message)
  return data
    .filter((f) => f.name !== '.emptyFolderPlaceholder')
    .map((f) => ({
      name: f.name,
      path: prefix ? `${prefix}/${f.name}` : f.name,
      folder: f.id === null,
      size: (f.metadata as { size?: number } | null)?.size,
      updated: f.updated_at ?? undefined,
      type: (f.metadata as { mimetype?: string } | null)?.mimetype,
    }))
    .sort((a, b) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name))
}

// اسم ملف آمن: حروف إنجليزي صغيرة وأرقام وشَرطة
export function safeName(name: string, ext: string) {
  const base = name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'file-' + Date.now().toString(36)}.${ext}`
}

// الصور بتتصغّر (أقصى عرض/طول ١٦٠٠) وتتحوّل webp عشان الموقع يفضل سريع
export async function prepareImage(file: File, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  if (scale === 1 && file.type === 'image/webp') return file
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', 0.85))
  if (!out) throw new Error('مقدرناش نجهّز الصورة')
  return out
}

export async function uploadFile(bucket: Bucket, folder: string, file: File, overwrite = false): Promise<string> {
  let body: Blob = file
  let ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (bucket === 'media') {
    if (!file.type.startsWith('image/')) throw new Error(`"${file.name}" مش صورة`)
    body = await prepareImage(file)
    ext = 'webp'
  } else {
    if (file.type !== 'audio/mpeg' && ext !== 'mp3') throw new Error(`"${file.name}" لازم يكون ملف mp3`)
    ext = 'mp3'
  }
  if (body.size > (bucket === 'media' ? 10 : 20) * 1024 * 1024) throw new Error(`"${file.name}" حجمه كبير أوي`)
  const path = (folder ? folder + '/' : '') + safeName(file.name, ext)
  const { error } = await supabase.storage.from(bucket).upload(path, body, { upsert: overwrite, contentType: bucket === 'media' ? 'image/webp' : 'audio/mpeg', cacheControl: '31536000' })
  if (error) throw new Error(/exists|Duplicate/i.test(error.message) ? `فيه ملف بنفس الاسم "${path}". غيّر اسم الملف أو علّم على "استبدال"` : error.message)
  return path
}

export async function removeFile(bucket: Bucket, path: string) {
  const { data, error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw new Error(error.message)
  if (!data?.length) throw new Error('مقدرناش نمسح الملف')
}

export async function usage(path: string) {
  const { data, error } = await supabase.rpc('admin_media_usage', { p_path: path })
  if (error) throw new Error(error.message)
  return data as { table_name: string; row_key: string }[]
}

// رابط مؤقت لسماع ملف أنشودة (الباكت مش عام)
export async function signedSong(path: string) {
  const { data, error } = await supabase.storage.from('songs').createSignedUrl(path, 600)
  if (error) throw new Error(error.message)
  return data.signedUrl
}

export const sizeAr = (n?: number) => (n == null ? '' : n < 1024 * 1024 ? `${Math.round(n / 1024).toLocaleString('ar-EG')} ك.ب` : `${(n / 1024 / 1024).toLocaleString('ar-EG', { maximumFractionDigits: 1 })} م.ب`)
