// خانات الأقسام والمواضيع وكروت الدروس (أسماء عربي + نوع كل خانة)
import type { FieldDef } from '../components/form/Fields'

const slug: FieldDef = { k: 'slug', label: 'الاسم المختصر (بيظهر في اللينك)', type: 'text', ltr: true, required: true, hint: 'حروف إنجليزي صغيرة وشَرطة، زي: my-topic. مينفعش يتغيّر بعد الإضافة' }

export const categoryFields: FieldDef[] = [
  { ...slug, readOnly: true },
  { k: 'title', label: 'اسم القسم', type: 'text', required: true },
  { k: 'short_title', label: 'الاسم في الكروت والقوايم', type: 'text', required: true },
  { k: 'subtitle', label: 'السطر الصغير تحت الاسم', type: 'text', required: true },
  { k: 'headline', label: 'عنوان إضافي فوق المواضيع', type: 'text', hint: 'سيبه فاضي لو مش عايزه يظهر' },
  { k: 'tagline_en', label: 'كلمة بالإنجليزي جنب العنوان', type: 'text', ltr: true, hint: 'سيبه فاضي لو مش عايزه يظهر' },
  { k: 'orb_image', label: 'صورة القسم (الكورة)', type: 'image', required: true },
  { k: 'decor', label: 'زينة الخلفية (إيموجي أو حروف)', type: 'tags' },
  { k: 'topic_shape', label: 'شكل كروت المواضيع', type: 'select', required: true, options: [['pill', 'كبسولة بالعرض'], ['circle', 'دواير']] },
  { k: 'lessons_layout', label: 'كروت الدروس في الصف', type: 'select', required: true, options: [['three', '٣ كروت'], ['two', '٢ كروت (أكبر)']] },
  { k: 'lessons_more', label: 'لينك "عرض الكل" للدروس', type: 'text', ltr: true, hint: 'مسار جوه الموقع زي /activities?cat=math. فاضي = الزرار مش ظاهر' },
  {
    k: 'path',
    label: 'مسار التعلّم (آخر الصفحة)',
    type: 'json',
    template: { title: 'مسار التعلّم', subtitle: 'أكمل الدروس واجمع النجوم', steps: [{ label: 'درس ١', state: 'current' }, { label: 'درس ٢', state: 'locked' }], reward: 'chest', reward_image: 'learn/reward-chest.webp' },
  },
]

export const newCategoryFields: FieldDef[] = [
  { ...slug },
  { k: 'title', label: 'اسم القسم', type: 'text', required: true },
  { k: 'subtitle', label: 'السطر الصغير تحت الاسم', type: 'text', required: true },
  { k: 'orb_image', label: 'صورة القسم', type: 'image', required: true },
]

export const layouts: [string, string][] = [
  ['items', 'حروف أو أرقام (تتبّع واختيار)'],
  ['stories', 'قصص ودروس'],
  ['concepts', 'دروس تفاعلية بأسئلة'],
  ['vocab', 'كلمات ونطق'],
]
export const layoutName = (l: unknown) => layouts.find(([v]) => v === l)?.[1] ?? 'من غير نوع'

const is = (...ls: string[]) => (r: Record<string, unknown>) => ls.includes(String(r.layout))

export const topicFields: FieldDef[] = [
  { ...slug, readOnly: true },
  { k: 'layout', label: 'نوع الموضوع', type: 'select', options: layouts, readOnly: true, hint: 'النوع بيحدد شكل الصفحة ومحتواها، فمينفعش يتغيّر بعد الإضافة' },
  { k: 'title', label: 'اسم الموضوع (في كارت القسم)', type: 'text', required: true },
  { k: 'image', label: 'صورة الموضوع', type: 'image', required: true },
  { k: 'page_title', label: 'عنوان صفحة الموضوع', type: 'text', hint: 'فاضي = نفس اسم الموضوع' },
  { k: 'page_subtitle', label: 'السطر الصغير في صفحة الموضوع', type: 'text' },
  { k: 'tagline', label: 'جملة ملوّنة تحت العنوان', type: 'json', template: { colored: '', rest: '' } },
  { k: 'decor', label: 'زينة الخلفية (إيموجي أو حروف)', type: 'tags' },
  // حروف وأرقام
  { k: 'item_kind', label: 'حروف ولا أرقام؟', type: 'select', options: [['letters', 'حروف'], ['numbers', 'أرقام']], show: is('items') },
  { k: 'lang', label: 'اللغة (للنطق)', type: 'select', required: true, options: [['ar-SA', 'عربي'], ['en-US', 'إنجليزي']], show: is('items') },
  { k: 'dir', label: 'اتجاه الكتابة', type: 'select', required: true, options: [['rtl', 'من اليمين (عربي)'], ['ltr', 'من الشمال (إنجليزي)']], show: is('items') },
  { k: 'meta', label: 'سطر المعلومات (المدة والسن)', type: 'text', show: is('items') },
  { k: 'choose_title', label: 'عنوان لعبة الاختيار', type: 'text', show: is('items') },
  // قصص
  { k: 'story_view', label: 'شكل عرض القصص', type: 'select', required: true, options: [['grid', 'كروت'], ['journey', 'رحلة (طريق)']], show: is('stories') },
  { k: 'search_placeholder', label: 'الكلام اللي جوه خانة البحث', type: 'text', show: is('stories') },
  { k: 'story_filters', label: 'أزرار التصفية', type: 'json', template: [{ id: 'all', icon: '⭐', label: 'الكل' }], show: is('stories') },
  { k: 'story_labels', label: 'كلمات صفحة القصة', type: 'json', template: { value: 'قيمة الحلقة', question: 'سؤال الحلقة', next: 'الحلقة التالية' }, show: is('stories') },
  // دروس تفاعلية
  { k: 'reward_image', label: 'صورة الجايزة', type: 'image', show: is('concepts', 'stories') },
  // كلمات
  { k: 'vocab', label: 'إعدادات صفحة الكلمات', type: 'json', template: { en: '', mode: 'sections', counter: 'كلمات', groups: [{ id: 'g1', icon: '⭐', label: 'مجموعة', en: 'Group' }] }, show: is('vocab') },
]

export const newTopicFields: FieldDef[] = [
  { k: 'layout', label: 'نوع الموضوع', type: 'select', required: true, options: layouts },
  { ...slug },
  { k: 'title', label: 'اسم الموضوع', type: 'text', required: true },
  { k: 'image', label: 'صورة الموضوع', type: 'image', required: true },
]

export const lessonFields: FieldDef[] = [
  { k: 'title', label: 'اسم الدرس', type: 'text', required: true },
  { k: 'thumbnail', label: 'صورة الكارت', type: 'image', required: true },
  { k: 'thumb_has_ui', label: 'الصورة فيها زرار تشغيل جاهز (منحطش زرار فوقها)', type: 'bool' },
  { k: 'link', label: 'الكارت بيفتح فين', type: 'text', ltr: true, hint: 'مسار جوه الموقع زي /learn/arabic/letters' },
  { k: 'meta', label: 'كلمات صغيرة على الكارت', type: 'tags', hint: 'زي: حروف، من ٤ إلى ٦ سنوات' },
  { k: 'duration', label: 'المدة', type: 'text', hint: 'زي ٠٤:٣٠' },
  { k: 'access', label: 'علامة على الكارت', type: 'select', options: [['free', 'مجاني'], ['locked', '🔒 للمشتركين']], hint: 'دي علامة بس؛ قفل المحتوى نفسه بيتحدد في الدرس' },
]

export const newLessonFields: FieldDef[] = [
  { k: 'id', label: 'المفتاح (حروف إنجليزي)', type: 'text', ltr: true, required: true, hint: 'زي: arabic-baa' },
  { k: 'title', label: 'اسم الدرس', type: 'text', required: true },
  { k: 'thumbnail', label: 'صورة الكارت', type: 'image', required: true },
  { k: 'link', label: 'الكارت بيفتح فين', type: 'text', ltr: true },
]
