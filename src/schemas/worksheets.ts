// أوراق العمل: بيانات الورقة، وشكل المحتوى لكل نوع
import type { FieldDef } from '../components/form/Fields'
import type { Json } from '../components/form/JsonForm'

export const wsKinds: [string, string][] = [
  ['trace', '✏️ تتبّع (حروف/أرقام/كلمات)'],
  ['count', '🔢 عدّ واكتب الرقم'],
  ['math', '➕ جمع وطرح بالصور'],
  ['match', '🔗 وصّل الكلمة بالصورة'],
  ['sequence', '🔢 كمّل الأرقام الناقصة'],
  ['first_letter', '🔤 أول حرف في الكلمة'],
  ['image', '🖼️ صورة جاهزة (ورقة مرسومة)'],
]
export const wsCategories: [string, string][] = [
  ['letters', 'الحروف'],
  ['numbers', 'الأرقام'],
  ['math', 'الحساب'],
  ['words', 'الكلمات'],
  ['english', 'English'],
]

export const worksheetFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'عنوان الورقة', type: 'text', required: true },
  { k: 'kind', label: 'نوع الورقة', type: 'select', options: wsKinds, required: true, hint: 'لو غيّرت النوع، لازم تظبط المحتوى تحت بالشكل الجديد' },
  { k: 'category', label: 'القسم', type: 'select', options: wsCategories, required: true, hint: 'أسماء الأقسام بتتغيّر من نصوص الصفحات ← صفحة أوراق العمل' },
  { k: 'instructions', label: 'التعليمات اللي فوق الورقة', type: 'text', hint: 'زي "عدّ الصور واكتب الرقم في المربع"' },
  { k: 'emoji', label: 'الأيقونة (إيموجي أو حرف)', type: 'text', required: true },
  { k: 'color', label: 'لون الكارت', type: 'text', ltr: true, required: true, hint: 'زي #FFC928' },
  { k: 'age_min', label: 'من سن', type: 'number', required: true },
  { k: 'age_max', label: 'لحد سن', type: 'number', required: true },
  { k: 'free', label: 'مجانية (للكل من غير اشتراك)', type: 'bool' },
]
export const newWorksheetFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة، زي letters-4' },
  ...worksheetFields.filter((f) => ['title', 'kind', 'category', 'emoji'].includes(f.k)),
]

// شكل المحتوى لكل نوع (لما الورقة تكون جديدة أو تدوس "ابدأ من الأول")
export const wsTemplates: Record<string, Json> = {
  trace: { items: ['أ', 'ب', 'ت'], dir: 'rtl' },
  count: { rows: [{ emoji: '🍎', n: 3 }] },
  math: { rows: [{ a: 2, b: 1, op: '+', emoji: '🍌' }] },
  match: { pairs: [{ word: 'قطة', emoji: '🐱' }] },
  sequence: { rows: ['1 2 _ 4 5'] },
  first_letter: { rows: [{ emoji: '🐱', word: 'قطة', choices: ['ق', 'ب', 'س'] }] },
  image: { image: '' },
}
export const wsLabels: Record<string, string> = {
  items: 'الحاجات اللي هتتتبّع (حرف أو رقم أو كلمة في كل خانة، لحد ٦)',
  dir: 'الاتجاه (rtl عربي / ltr إنجليزي)',
  rows: 'السطور (لحد ٦)',
  pairs: 'الكلمات والصور (لحد ٦)',
  emoji: 'الصورة (إيموجي)',
  n: 'العدد (لحد ١٢)',
  a: 'الرقم الأول',
  b: 'الرقم التاني',
  op: 'العملية (+ أو -)',
  word: 'الكلمة',
  choices: 'الحروف اللي يختار منها',
}
export const wsHints: Record<string, string> = {
  sequence: 'كل سطر أرقام بينهم مسافة، واكتب _ مكان الرقم الناقص. مثال: 1 2 _ 4 5',
  math: 'في الطرح: الصور اللي هتتشال بيتحط عليها ✕ لوحدها',
  match: 'الصور بتتلخبط لوحدها في الورقة علشان الطفل يوصّل',
  image: 'ارفع صورة الورقة (A4 طولي) وهتتطبع زي ما هي',
}
