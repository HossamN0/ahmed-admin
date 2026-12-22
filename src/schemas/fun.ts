// خانات قسم Fun: الأقسام، التصنيفات، العناصر (أناشيد/كرتون/ألعاب)، تحديات اليوم
import type { FieldDef } from '../components/form/Fields'

export const sectionNames: Record<string, { name: string; icon: string; item: string }> = {
  songs: { name: 'الأناشيد', icon: '🎵', item: 'أنشودة' },
  cartoons: { name: 'الكرتون', icon: '📺', item: 'كرتون' },
  games: { name: 'الألعاب', icon: '🎮', item: 'لعبة' },
}

export const funSectionFields: FieldDef[] = [
  { k: 'title', label: 'اسم القسم', type: 'text', required: true },
  { k: 'subtitle', label: 'السطر الصغير', type: 'text', required: true },
  { k: 'image', label: 'صورة القسم (في صفحة Fun)', type: 'image', required: true },
  { k: 'search_placeholder', label: 'الكلام اللي جوه خانة البحث', type: 'text', hint: 'فاضي = مفيش خانة بحث' },
  { k: 'promo', label: 'بانر إعلان صغير', type: 'json', template: { title: '', subtitle: '' } },
]

export const funCategoryFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'اسم التصنيف', type: 'text', required: true },
  { k: 'image', label: 'الصورة', type: 'image' },
  { k: 'icon', label: 'أيقونة (إيموجي، لو مفيش صورة)', type: 'text' },
]
export const newFunCategoryFields: FieldDef[] = [
  { k: 'slug', label: 'الاسم المختصر', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة' },
  { k: 'title', label: 'اسم التصنيف', type: 'text', required: true },
  { k: 'icon', label: 'أيقونة (إيموجي)', type: 'text' },
]

export const funItemFields = (cats: [string, string][], section: string): FieldDef[] => [
  { k: 'slug', label: 'الاسم المختصر (في اللينك)', type: 'text', ltr: true, readOnly: true },
  { k: 'title', label: 'الاسم', type: 'text', required: true },
  { k: 'subtitle', label: 'سطر صغير', type: 'text' },
  { k: 'category', label: 'التصنيف', type: 'select', required: true, options: cats },
  { k: 'free', label: 'مجاني (مفتوح لغير المشتركين)', type: 'bool', hint: 'لو مش مجاني، المحتوى بيتقفل في قاعدة البيانات لغير المشتركين' },
  { k: 'featured', label: '⭐ مختار في صفحة Fun الرئيسية', type: 'bool' },
  { k: 'image', label: 'الصورة', type: 'image', required: true },
  ...(section === 'songs' ? [{ k: 'artist', label: 'المغني', type: 'text' } as FieldDef] : []),
  { k: 'seconds', label: section === 'games' ? 'مدة اللعب التقريبية (ثواني)' : 'المدة (ثواني)', type: 'number', required: true },
  { k: 'age_min', label: 'من سن', type: 'number', required: true },
  { k: 'age_max', label: 'لحد سن', type: 'number', required: true },
  { k: 'rating', label: 'التقييم (١ لـ ٥ نجوم)', type: 'select', numeric: true, options: [['1', '⭐'], ['2', '⭐⭐'], ['3', '⭐⭐⭐'], ['4', '⭐⭐⭐⭐'], ['5', '⭐⭐⭐⭐⭐']] },
  { k: 'badge', label: 'علامة على الكارت', type: 'text', hint: 'زي: جديد، الأكثر مشاهدة. فاضي = مفيش' },
]
export const newFunItemFields = (cats: [string, string][]): FieldDef[] => [
  { k: 'slug', label: 'الاسم المختصر (في اللينك)', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة' },
  { k: 'title', label: 'الاسم', type: 'text', required: true },
  { k: 'category', label: 'التصنيف', type: 'select', required: true, options: cats },
  { k: 'image', label: 'الصورة', type: 'image', required: true },
]

export const gameKinds: [string, string][] = [
  ['memory', '🃏 ذاكرة (اقلب الكروت)'],
  ['puzzle', '🧩 بازل صور'],
  ['coloring', '🖍️ تلوين'],
  ['maze', '🌀 متاهة'],
  ['stars', '⭐ اجمع النجوم'],
  ['race', '🏁 سباق حساب'],
]
// إعدادات تبدأ بيها كل لعبة جديدة
export const gameTemplates: Record<string, object> = {
  memory: { levels: [{ cols: 4, cards: ['🦊', '⭐', '🌙', '🎈'] }] },
  puzzle: { cols: 3, rows: 2, images: ['fun/cartoon-garden.webp'] },
  coloring: { palette: ['#ffd23a', '#ff6fb5', '#4cc3ff', '#5be37a'], pictures: [{ name: 'دائرة', regions: ['M100 20a80 80 0 1 1 0 160a80 80 0 1 1 0-160z'] }] },
  maze: { levels: [['#######', '#S...*#', '#.###.#', '#....E#', '#######']] },
  stars: { goal: 10, stars: ['⭐', '🌟'], traps: ['🌧️'], seconds: 30 },
  race: { count: 10, seconds: 25 },
}
export const gameLabels: Record<string, string> = {
  levels: 'المراحل',
  cols: 'عدد الأعمدة',
  rows: 'عدد الصفوف',
  cards: 'الكروت (إيموجي)',
  images: 'الصور',
  palette: 'الألوان (أكواد)',
  pictures: 'الرسومات',
  name: 'اسم الرسمة',
  regions: 'أجزاء الرسمة (SVG path)',
  goal: 'عدد النجوم المطلوب',
  stars: 'النجوم (إيموجي)',
  traps: 'الحاجات اللي لازم يبعد عنها',
  seconds: 'الوقت بالثواني',
  count: 'عدد الأسئلة',
}
export const gameHints: Record<string, string> = {
  maze: 'كل مرحلة صفوف: # حيطة، . طريق، S البداية، E النهاية، * نجمة. كل الصفوف لازم نفس الطول.',
  coloring: 'الرسومات بتتعمل بمسارات SVG (حجم ٢٠٠×٢٠٠). كل جزء بيتلوّن لوحده.',
  memory: 'كل كارت بيتكرر مرتين في اللعبة تلقائيًا.',
  puzzle: 'الصور مسارات من الملفات، والطفل بيختار واحدة ويرتّبها.',
}

export const weekdays: [string, string][] = [
  ['0', 'الأحد'],
  ['1', 'الاتنين'],
  ['2', 'التلات'],
  ['3', 'الأربع'],
  ['4', 'الخميس'],
  ['5', 'الجمعة'],
  ['6', 'السبت'],
]
export const challengeFields = (games: [string, string][]): FieldDef[] => [
  { k: 'weekday', label: 'اليوم', type: 'select', numeric: true, options: weekdays, hint: '"مفيش" = التحدي الافتراضي لأي يوم ملوش تحدي' },
  { k: 'item_id', label: 'اللعبة', type: 'select', required: true, options: games },
  { k: 'title', label: 'العنوان', type: 'text', required: true },
  { k: 'body', label: 'الوصف', type: 'text', required: true },
  { k: 'goal', label: 'عدد النجوم المطلوب (١ لـ ٣٠)', type: 'number', required: true },
  { k: 'reward', label: 'الهدية (إيموجي)', type: 'text', required: true },
]
