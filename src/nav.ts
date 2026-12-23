// أقسام لوحة التحكم — ready = اتعمل، غير كده بيظهر "قريبًا"
export type NavItem = { to: string; label: string; icon: string; ready?: boolean }
export type NavGroup = { title: string; items: NavItem[] }

export const nav: NavGroup[] = [
  { title: 'عام', items: [{ to: '/', label: 'الرئيسية', icon: '📊', ready: true }] },
  {
    title: 'الموقع',
    items: [
      { to: '/texts', label: 'نصوص الصفحات', icon: '📝', ready: true },
      { to: '/categories', label: 'الأقسام والمواضيع', icon: '🗂️', ready: true },
      { to: '/cards', label: 'الكروت المختارة', icon: '🃏', ready: true },
    ],
  },
  {
    title: 'التعلّم',
    items: [
      { to: '/lessons', label: 'الدروس والأسئلة', icon: '🧩', ready: true },
      { to: '/stories', label: 'القصص', icon: '📖', ready: true },
      { to: '/worksheets', label: 'أوراق العمل', icon: '🖨️', ready: true },
    ],
  },
  {
    title: 'Fun',
    items: [
      { to: '/fun/songs', label: 'الأناشيد', icon: '🎵', ready: true },
      { to: '/fun/cartoons', label: 'الكرتون', icon: '📺', ready: true },
      { to: '/fun/games', label: 'الألعاب وتحدي اليوم', icon: '🎮', ready: true },
      { to: '/fun', label: 'ترتيب أقسام Fun', icon: '🤩', ready: true },
    ],
  },
  { title: 'الملفات', items: [{ to: '/media', label: 'الصور والصوت', icon: '🖼️', ready: true }] },
  {
    title: 'الناس والفلوس',
    items: [
      { to: '/users', label: 'الحسابات والأطفال', icon: '👨‍👩‍👧', ready: true },
      { to: '/users?t=nursery', label: 'الحضانات', icon: '🏫', ready: true },
      { to: '/support', label: 'رسايل الدعم', icon: '💬', ready: true },
      { to: '/referrals', label: 'ادعي صاحبك', icon: '🎁', ready: true },
      { to: '/plans', label: 'الخطط والأسعار', icon: '💳', ready: true },
    ],
  },
  {
    title: 'إعدادات',
    items: [
      { to: '/rewards', label: 'الأوسمة والمستويات', icon: '🏅', ready: true },
      { to: '/shop', label: 'متجر النجوم والسلسلة', icon: '🧸', ready: true },
      { to: '/legal', label: 'الشروط والخصوصية والاسترداد', icon: '⚖️', ready: true },
      { to: '/log', label: 'سجل التعديلات', icon: '📜', ready: true },
    ],
  },
]
