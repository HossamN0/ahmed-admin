import { useLocation } from 'react-router-dom'
import { nav } from '../nav'
import { PageHeader } from '../components/ui'

// الأقسام اللي لسه هتتعمل في المراحل الجاية
export default function SoonPage() {
  const { pathname } = useLocation()
  const item = nav.flatMap((g) => g.items).find((i) => i.to === pathname)
  return (
    <>
      <PageHeader title={item ? `${item.icon} ${item.label}` : 'الصفحة مش موجودة'} />
      <div className="card p-8 text-center">
        <img src="/mascot.webp" alt="" className="mascot-img mx-auto h-24" />
        <p className="mt-2 text-xl font-extrabold">{item ? 'القسم ده جاي في المراحل الجاية' : 'مفيش صفحة بالعنوان ده'}</p>
      </div>
    </>
  )
}
