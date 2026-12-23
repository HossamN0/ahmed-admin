// متجر النجوم وجوايز سلسلة الأيام
import type { FieldDef } from '../components/form/Fields'
import type { Json } from '../components/form/JsonForm'

export const shopKinds: [string, string][] = [
  ['color', '🎨 لون فانوس'],
  ['hat', '🎩 قبعة'],
  ['glasses', '🕶️ نضارة'],
  ['pet', '🐾 صاحب'],
  ['decor', '🧸 ديكور للأوضة'],
  ['background', '🖼️ خلفية الأوضة'],
]
export const spots: [string, string][] = [
  ['wall-left', 'الحيطة (شمال)'],
  ['wall-right', 'الحيطة (يمين)'],
  ['window', 'الشباك'],
  ['shelf', 'الرف'],
  ['floor-left', 'الأرض (شمال)'],
  ['floor-right', 'الأرض (يمين)'],
  ['rug', 'السجادة'],
]
export const shopFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'الاسم اللي بيظهر للطفل', type: 'text', required: true },
  { k: 'kind', label: 'النوع', type: 'select', options: shopKinds, required: true, hint: 'لو غيّرت النوع، ظبط الشكل تحت' },
  { k: 'price', label: 'السعر بالنجوم', type: 'number', required: true, hint: 'صفر = ببلاش لكل الأطفال' },
  { k: 'active', label: 'ظاهر في المتجر', type: 'bool' },
]
export const newShopFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة، زي red-hat' },
  ...shopFields.filter((f) => ['title', 'kind', 'price'].includes(f.k)),
]
// شكل كل نوع
export const lookTemplates: Record<string, Json> = {
  color: { colors: ['#fff1a8', '#FFC928', '#d98a00'] },
  hat: { emoji: '🎩' },
  glasses: { emoji: '🕶️' },
  pet: { emoji: '🐱' },
  decor: { emoji: '🪴', spot: 'floor-left' },
  background: { bg: 'linear-gradient(180deg,#1b2577,#070b2e)' },
}
export const lookLabels: Record<string, string> = {
  colors: 'الألوان (فاتح، أساسي، غامق) — زي #FFC928',
  emoji: 'الشكل (إيموجي)',
  spot: 'مكانه في الأوضة',
  bg: 'الخلفية (CSS gradient)',
}

export const milestoneFields: FieldDef[] = [
  { k: 'days', label: 'عدد الأيام ورا بعض', type: 'number', required: true, hint: 'من ٢ لـ ٣٦٥' },
  { k: 'stars', label: 'الجايزة (نجوم)', type: 'number', required: true },
  { k: 'icon', label: 'الأيقونة (إيموجي)', type: 'text', required: true },
  { k: 'title', label: 'الاسم', type: 'text', required: true, hint: 'زي "أسبوع كامل"' },
]
