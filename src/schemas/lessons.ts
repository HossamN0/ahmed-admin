// خانات المحتوى اللي جوه المواضيع: الحروف والأرقام، كروت الشرح، الدروس التفاعلية، الكلمات
import type { FieldDef } from '../components/form/Fields'

const slug = (label = 'الاسم المختصر (في اللينك)'): FieldDef => ({ k: 'slug', label, type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وأرقام وشَرطة. مينفعش يتغيّر بعد الإضافة' })
const artHint = 'لو مفيش صورة: كلام أو حروف بتترسم كبيرة مكان الصورة (زي: بَ بُ بِ). لازم صورة أو رسم بالكلام'

export const itemFields: FieldDef[] = [
  { ...slug(), readOnly: true },
  { k: 'char', label: 'الحرف أو الرقم نفسه', type: 'text', required: true, hint: 'اللي بيظهر كبير ويتتبّع، زي: ب أو ٣ أو B' },
  { k: 'name', label: 'الاسم', type: 'text', required: true, hint: 'زي: باء، ثلاثة' },
  { k: 'say', label: 'النطق (اللي بيتقال بالصوت)', type: 'text', required: true },
  { k: 'lesson_title', label: 'عنوان صفحة الدرس', type: 'text', required: true },
  { k: 'lesson_subtitle', label: 'السطر الصغير في صفحة الدرس', type: 'text', required: true },
  { k: 'featured_title', label: 'عنوان الكارت المميّز', type: 'text', required: true },
  { k: 'featured_desc', label: 'وصف الكارت المميّز', type: 'text', required: true },
  { k: 'image', label: 'صورة الكارت المميّز', type: 'image', hint: 'اختياري؛ لو فاضي بيظهر الحرف نفسه' },
  {
    k: 'examples',
    label: 'الأمثلة (كلمات بالحرف أو أشياء بتتعدّ)',
    type: 'json',
    required: true,
    template: [{ word: '', emoji: '' }],
    labels: { word: 'الكلمة', emoji: 'الإيموجي', count: 'العدد (للأرقام)' },
  },
]
export const newItemFields: FieldDef[] = [
  slug(),
  { k: 'char', label: 'الحرف أو الرقم نفسه', type: 'text', required: true },
  { k: 'name', label: 'الاسم', type: 'text', required: true },
]

export const conceptFields: FieldDef[] = [
  { k: 'title', label: 'العنوان', type: 'text', required: true },
  { k: 'caption', label: 'سطر صغير تحت العنوان', type: 'text' },
  { k: 'say', label: 'اللي بيتقال لما الطفل يدوس', type: 'textarea', required: true },
  { k: 'size', label: 'حجم الكارت', type: 'select', required: true, options: [['tile', 'صغير (مربع)'], ['panel', 'كبير (بالعرض)']] },
  { k: 'image', label: 'الصورة', type: 'image' },
  { k: 'art', label: 'رسم بالكلام بدل الصورة', type: 'text', hint: artHint },
]
export const newConceptFields: FieldDef[] = [
  { k: 'title', label: 'العنوان', type: 'text', required: true },
  { k: 'say', label: 'اللي بيتقال لما الطفل يدوس', type: 'text', required: true },
  { k: 'art', label: 'رسم بالكلام (أو حط صورة بعد الإضافة)', type: 'text', required: true },
]

export const activityFields: FieldDef[] = [
  { ...slug(), readOnly: true },
  { k: 'title', label: 'اسم الدرس', type: 'text', required: true },
  { k: 'free', label: 'مجاني (مفتوح لغير المشتركين)', type: 'bool', hint: 'لو مش مجاني، الأسئلة بتتقفل في قاعدة البيانات لغير المشتركين' },
  { k: 'image', label: 'الصورة', type: 'image' },
  { k: 'art', label: 'رسم بالكلام بدل الصورة', type: 'text', hint: artHint },
]
export const newActivityFields: FieldDef[] = [
  slug(),
  { k: 'title', label: 'اسم الدرس', type: 'text', required: true },
  { k: 'art', label: 'رسم بالكلام (أو حط صورة بعد الإضافة)', type: 'text', required: true },
  { k: 'free', label: 'مجاني', type: 'bool' },
]

export const wordFields = (groups: [string, string][], dialog: boolean): FieldDef[] => [
  { ...slug(), readOnly: true },
  { k: 'word', label: 'الكلمة (أو الجملة)', type: 'text', required: true },
  { k: 'meaning', label: 'المعنى بالعربي', type: 'text', required: true },
  { k: 'say', label: 'النطق لو مختلف عن الكلمة', type: 'text', hint: 'فاضي = بينطق الكلمة نفسها' },
  ...(groups.length ? [{ k: 'grp', label: 'المجموعة', type: 'select', options: groups } as FieldDef] : []),
  ...(dialog ? [{ k: 'speaker', label: 'مين بيقول الجملة', type: 'select', options: [['a', 'الشخص الأول'], ['b', 'الشخص التاني']] } as FieldDef] : []),
  { k: 'image', label: 'الصورة', type: 'image' },
  { k: 'emoji', label: 'إيموجي (لو مفيش صورة)', type: 'text' },
  { k: 'color', label: 'لون (للألوان بس)', type: 'text', ltr: true, hint: 'كود اللون زي #facc15' },
]
export const newWordFields: FieldDef[] = [
  slug(),
  { k: 'word', label: 'الكلمة', type: 'text', required: true },
  { k: 'meaning', label: 'المعنى بالعربي', type: 'text', required: true },
  { k: 'emoji', label: 'إيموجي', type: 'text' },
]

export const nounFields: FieldDef[] = [
  { k: 'emoji', label: 'الإيموجي', type: 'text', required: true },
  { k: 'one', label: 'واحد (زي: تفاحة واحدة)', type: 'text', required: true },
  { k: 'two', label: 'اتنين (زي: تفاحتان)', type: 'text', required: true },
  { k: 'many', label: 'جمع (زي: تفاحات)', type: 'text', required: true },
]
