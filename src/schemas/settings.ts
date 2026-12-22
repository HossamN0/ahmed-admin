// الخطط والأوسمة والمستويات والشروط
import type { FieldDef } from '../components/form/Fields'

const slugNew: FieldDef = { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة، ومش بيتغيّر بعد كده' }
const slugRO: FieldDef = { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, readOnly: true }
const periods: [string, string][] = [
  ['month', 'شهري'],
  ['year', 'سنوي'],
]

export const planFields: FieldDef[] = [
  slugRO,
  { k: 'icon', label: 'الأيقونة (إيموجي)', type: 'text', required: true },
  { k: 'title', label: 'الاسم القصير', type: 'text', required: true, hint: 'زي "شهري"' },
  { k: 'full_title', label: 'الاسم الكامل', type: 'text', required: true, hint: 'زي "الخطة الشهرية"' },
  { k: 'price', label: 'السعر', type: 'number', required: true, hint: 'رقم صحيح بالجنيه. الدفع الأونلاين هيتربط بالسعر ده' },
  { k: 'currency', label: 'العملة', type: 'text', required: true },
  { k: 'period', label: 'المدة', type: 'select', options: periods, required: true },
  { k: 'period_label', label: 'كلمة المدة جنب السعر', type: 'text', required: true, hint: 'زي "شهر" ← "١٧٩ جنيه / شهر"' },
  { k: 'trial_days', label: 'أيام التجربة المجانية', type: 'number', required: true, hint: 'من ٠ لـ ٣٠. صفر = مفيش تجربة' },
  { k: 'badge', label: 'شارة فوق الكارت', type: 'text', hint: 'زي "الأكثر توفيرًا". سيبها فاضية لو مش عايز' },
  { k: 'tagline', label: 'جملة تسويقية', type: 'text' },
  { k: 'equivalent', label: 'يعادل كام', type: 'text', hint: 'زي "يعادل ٧٥ جنيها شهريا"' },
  { k: 'note', label: 'ملاحظة صغيرة', type: 'text' },
  { k: 'highlighted', label: 'كارت مميّز (لونه دهبي)', type: 'bool' },
]
export const newPlanFields: FieldDef[] = [slugNew, ...planFields.filter((f) => ['icon', 'title', 'full_title', 'price', 'period', 'period_label'].includes(f.k))]

export const levelFields: FieldDef[] = [
  { k: 'rank', label: 'رقم المستوى', type: 'number', readOnly: true },
  { k: 'icon', label: 'الأيقونة (إيموجي)', type: 'text', required: true },
  { k: 'title', label: 'اسم المستوى', type: 'text', required: true },
  { k: 'min_stars', label: 'بيبدأ من كام نجمة', type: 'number', required: true, hint: 'الطفل بيوصل المستوى ده لما نجومه توصل للرقم ده. مينفعش مستويين بنفس الرقم' },
]
export const newLevelFields = levelFields.filter((f) => f.k !== 'rank')

export const badgeKinds: [string, string][] = [
  ['stars', 'عدد النجوم'],
  ['lessons', 'عدد الدروس'],
  ['games', 'مرات اللعب'],
  ['cartoons', 'حلقات الكرتون'],
  ['category', 'دروس قسم معيّن'],
]
export const badgeFields = (cats: [string, string][], isNew = false): FieldDef[] => [
  isNew ? slugNew : slugRO,
  { k: 'icon', label: 'الأيقونة (إيموجي)', type: 'text', required: true },
  { k: 'title', label: 'اسم الوسام', type: 'text', required: true },
  { k: 'description', label: 'الطفل يعمل إيه عشان ياخده', type: 'text', required: true, hint: 'زي "خلّص ١٠ دروس"' },
  { k: 'kind', label: 'بيتحسب بـ', type: 'select', options: badgeKinds, required: true },
  { k: 'category_slug', label: 'القسم', type: 'select', options: cats, required: true, show: (r) => r.kind === 'category' },
  { k: 'goal', label: 'الهدف (العدد)', type: 'number', required: true, hint: 'لازم أكبر من صفر' },
]
// القسم بيتسجّل بس لو النوع "دروس قسم معيّن"
export const badgeNormalize = (r: Record<string, unknown>) => (r.kind === 'category' ? r : { ...r, category_slug: null })

export const legalFields: FieldDef[] = [
  { k: 'title', label: 'عنوان الصفحة', type: 'text', required: true },
  { k: 'intro', label: 'المقدمة', type: 'textarea', required: true },
  { k: 'updated_on', label: 'آخر تحديث', type: 'date', required: true, hint: 'بيظهر للزوار. غيّره لما تعدّل حاجة مهمة' },
  { k: 'sections', label: 'البنود', type: 'json', template: [{ title: '', body: '' }], labels: { title: 'عنوان البند', body: 'نص البند' } },
]

// كروت "أحدث المحتوى" في الرئيسية و"دروس مختارة" في Learn
export const cardSections: Record<string, { name: string; icon: string; page: string }> = {
  home_latest: { name: 'أحدث المحتوى (الرئيسية)', icon: '🏠', page: '/' },
  learn_featured: { name: 'دروس مختارة (Learn)', icon: '🎓', page: '/learn' },
}
export const cardFields: FieldDef[] = [
  { k: 'id', label: 'الاسم المختصر', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'العنوان', type: 'text', required: true },
  { k: 'thumbnail', label: 'الصورة', type: 'image', required: true },
  { k: 'link', label: 'بيفتح فين', type: 'text', ltr: true, hint: 'مسار جوه الموقع، بيبدأ بـ / (زي /learn/math/numbers)' },
  { k: 'duration', label: 'المدة', type: 'text', hint: 'زي ٠٥:٢٤. سيبها فاضية لو مش عايزها تظهر' },
  { k: 'tags', label: 'الوسوم', type: 'tags', hint: 'كلمات صغيرة تحت العنوان، زي: رياضيات' },
]
export const newCardFields: FieldDef[] = [{ ...cardFields[0], readOnly: false, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة' }, ...cardFields.slice(1, 4)]
