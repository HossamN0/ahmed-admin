// أسماء الخانات بالعربي (المفاتيح في قاعدة البيانات بالإنجليزي) + ترتيب ظهورها
export const labels: Record<string, string> = {
  title: 'العنوان',
  tagline: 'الجملة الكبيرة تحت العنوان',
  subtitle: 'السطر الصغير',
  headline: 'العنوان الكبير',
  search_placeholder: 'الكلام اللي جوه خانة البحث',
  placeholder: 'الكلام اللي جوه خانة البحث',
  latest_title: 'عنوان "أحدث المحتوى"',
  featured_title: 'عنوان الكروت المختارة',
  featured_more: 'لينك "عرض الكل"',
  see_all: 'كلمة "عرض الكل"',
  quick_links: 'الاختصارات',
  quick: 'الاختصارات',
  quick_title: 'عنوان الاختصارات',
  list_title: 'عنوان القائمة',
  to: 'اللينك (بيفتح فين)',
  label: 'الاسم',
  icon: 'الأيقونة (إيموجي)',
  desc: 'الوصف',
  key: 'المفتاح (متغيّروش)',
  color: 'اللون (كود)',
  plans: 'صفحة الخطط',
  checkout: 'صفحة الدفع',
  features: 'المميزات',
  methods: 'طرق الدفع',
  cta: 'الزرار الأساسي',
  cancel_note: 'جملة الإلغاء',
  secure_note: 'جملة الأمان',
  charge_note: 'جملة الخصم',
  login: 'صفحة الدخول',
  register: 'صفحة التسجيل',
  forgot: 'صفحة نسيت كلمة المرور',
  reset: 'صفحة كلمة مرور جديدة',
  badges: 'الشارات',
  badges_title: 'عنوان الأوسمة',
  total_label: 'الكلمة تحت عدد النجوم',
  stats: 'الأرقام',
  lessons: 'الدروس',
  games: 'الألعاب',
  cartoons: 'الكرتون',
  categories_title: 'عنوان "النجوم في كل قسم"',
  recent_title: 'عنوان "كمّل من حيث وقفت"',
  next_level: 'جملة المستوى الجاي',
  max_level: 'جملة أعلى مستوى',
  empty: 'الجملة لما مفيش حاجة',
  start_cta: 'زرار البداية',
  guest_note: 'رسالة الزائر',
  guest_cta: 'زرار الزائر',
  guest_title: 'عنوان الزائر',
  guest_body: 'كلام الزائر',
  done_label: 'جملة "خلّصت كام"',
  button: 'كلمة الزرار',
  hint: 'التلميح',
  results: 'جملة عدد النتايج',
  kinds: 'أنواع النتايج',
  suggestions: 'كلمات مقترحة',
  profile_title: 'عنوان البيانات',
  subscription_title: 'عنوان الاشتراك',
  stars_title: 'عنوان التقدّم',
  password_title: 'عنوان كلمة المرور',
  danger_title: 'عنوان مسح الحساب',
  danger_body: 'تحذير مسح الحساب',
  confirm_word: 'كلمة التأكيد',
  status: 'حالات الاشتراك',
  trialing: 'تجربة',
  active: 'مشترك',
  canceled: 'ملغي',
  expired: 'منتهي',
  no_subscription: 'جملة "مفيش اشتراك"',
  subscribe_cta: 'زرار الاشتراك',
  logout: 'زرار الخروج',
  updated_label: 'كلمة "آخر تحديث"',
  back: 'زرار الرجوع',
  contact_title: 'عنوان التواصل',
  contact_email: 'إيميل التواصل (فاضي = مش ظاهر)',
  topic: 'أقسام',
  story: 'قصص',
  activity: 'دروس تفاعلية',
  item: 'حروف وأرقام',
  word: 'كلمات',
  song: 'أناشيد',
  cartoon: 'كرتون',
  game: 'ألعاب',
}

const order = ['title', 'headline', 'tagline', 'subtitle', 'label', 'icon', 'desc', 'to']
export const sortKeys = (keys: string[]) =>
  [...keys].sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b)
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    return 0
  })

export const labelOf = (k: string) => labels[k] ?? k

// ملاحظات بتظهر تحت الخانة
export function hintOf(key: string, value: string) {
  if (/\*[^*]+\*/.test(value) || key === 'tagline') return 'الكلمة اللي بين نجمتين *كده* بتظهر بلون ذهبي'
  if (/\{\w+\}/.test(value)) return `سيب ${value.match(/\{\w+\}/g)!.join(' و ')} زي ما هي، بتتبدل برقم`
  if (key === 'to' || key.endsWith('_more')) return 'مسار جوه الموقع، بيبدأ بـ /'
  return undefined
}

// خانات قيمها محددة: بتظهر كاختيار بدل كتابة
export const enums: Record<string, [string, string][]> = {
  state: [
    ['done', '✅ خلصت'],
    ['current', '⭐ الحالية'],
    ['locked', '🔒 مقفولة'],
    ['todo', '⏳ لسه'],
  ],
  reward: [
    ['chest', 'صندوق كنز'],
    ['trophy', 'كاس'],
  ],
  mode: [
    ['sections', 'أقسام'],
    ['chips', 'أزرار فوق'],
    ['dialog', 'محادثة'],
  ],
}
Object.assign(labels, {
  steps: 'الخطوات',
  state: 'الحالة',
  reward: 'شكل الجايزة',
  reward_image: 'صورة الجايزة',
  stars: 'جملة النجوم',
  colored: 'الجزء الملوّن',
  rest: 'باقي الجملة',
  en: 'بالإنجليزي',
  groups: 'المجموعات',
  counter: 'اسم العدّاد',
  mode: 'طريقة العرض',
  id: 'المفتاح (حروف إنجليزي)',
  value: 'قيمة الحلقة',
  question: 'سؤال الحلقة',
  activity: 'النشاط',
  next: 'التالي',
  done: 'خلصت',
  showAll: 'عرض الكل',
  solved: 'اتحلّت',
  progress: 'جملة التقدّم',
  search: 'خانة البحث',
  people: 'الأشخاص',
  words: 'الكلمات',
})
