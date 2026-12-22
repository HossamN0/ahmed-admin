// خانات القصة (الكارت والصفحة) — نص القصة والسؤال والنشاط ليهم محرّرات خاصة
import type { FieldDef } from '../components/form/Fields'

export const storyFields = (groups: [string, string][]): FieldDef[] => [
  { k: 'slug', label: 'الاسم المختصر (في اللينك)', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'اسم القصة', type: 'text', required: true },
  { k: 'subtitle', label: 'سطر صغير تحت الاسم', type: 'text', hint: 'زي: عليه السلام، رضي الله عنه' },
  { k: 'free', label: 'مجانية (مفتوحة لغير المشتركين)', type: 'bool', hint: 'لو مش مجانية، نص القصة بيتقفل في قاعدة البيانات لغير المشتركين' },
  ...(groups.length ? [{ k: 'grp', label: 'التصنيف (زرار التصفية)', type: 'select', options: groups } as FieldDef] : []),
  { k: 'summary', label: 'ملخص القصة', type: 'textarea', required: true },
  { k: 'value', label: 'القيمة اللي بتعلّمها', type: 'text', required: true, hint: 'زي: الصبر والثبات على الحق' },
  { k: 'age_min', label: 'من سن', type: 'number', required: true },
  { k: 'age_max', label: 'لحد سن', type: 'number', required: true },
  { k: 'minutes', label: 'مدة القراية (دقايق)', type: 'number', required: true },
  { k: 'image', label: 'صورة الكارت', type: 'image', required: true },
  { k: 'image_wide', label: 'الصورة العريضة (فوق القصة)', type: 'image', required: true },
  { k: 'coloring_image', label: 'صورة للتلوين (اختياري)', type: 'image' },
  { k: 'compact', label: 'كارت صغير (في آخر القايمة)', type: 'bool' },
]

export const newStoryFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر (في اللينك)', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة، زي: prophet-yunus' },
  { k: 'title', label: 'اسم القصة', type: 'text', required: true },
  { k: 'image', label: 'صورة الكارت', type: 'image', required: true },
]
