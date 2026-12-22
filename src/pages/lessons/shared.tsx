// أجزاء مشتركة بين صفحات المحتوى اللي جوه المواضيع
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { nextSort, useRow, useRows, type Row } from '../../lib/db'
import { Crumbs, DeleteZone, NewButton, RecordEditor, SortList } from '../../components/Editor'
import type { FieldDef } from '../../components/form/Fields'
import { ErrorBox, Loading } from '../../components/ui'

// الموضوع + القسم بتاعه (لمسار الصفحة واللينكات)
export function useTopic(section: 'lessons' | 'stories' = 'lessons') {
  const { topicId } = useParams()
  const q = useRow('topics', 'id', Number(topicId), 'id, slug, title, layout, item_kind, vocab, story_filters, category_slug, categories(title)')
  const t = q.data
  const cat = (t?.categories as { title?: string } | undefined)?.title ?? ''
  return {
    q,
    t,
    id: Number(topicId),
    base: `/${section}/${topicId}`,
    site: t ? `/learn/${t.category_slug}/${t.slug}` : '',
    crumbs: t ? ([[section === 'lessons' ? 'الدروس والأسئلة' : 'القصص', `/${section}`], [`${cat} • ${t.title}`, `/${section}/${topicId}`]] as [string, string?][]) : [],
  }
}

type Q = { isLoading: boolean; error: Error | null; refetch: () => unknown; data?: unknown }
export function Gate({ q, children }: { q: Q; children: () => ReactNode }) {
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  if (!q.data) return <ErrorBox message="مش موجود (يمكن اتمسح)" />
  return <>{children()}</>
}

// قايمة عناصر جوه الموضوع: ترتيب + إضافة + لينك للتعديل
export function ChildList({ table, topicId, select, newLabel, newFields, base = {}, prepare, to, render, empty, hint }: { table: string; topicId: number; select: string; newLabel: string; newFields: FieldDef[]; base?: Row; prepare?: (r: Row) => Row; to: (r: Row) => string; render: (r: Row) => ReactNode; empty: string; hint?: string }) {
  const nav = useNavigate()
  const q = useRows(table, { eq: { topic_id: topicId }, select })
  if (q.isLoading) return <Loading />
  if (q.error) return <ErrorBox message={q.error.message} onRetry={() => q.refetch()} />
  const rows = q.data!
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lilac">{hint ?? 'بتظهر في الموقع بالترتيب ده.'}</p>
        <NewButton label={newLabel} table={table} fields={newFields} base={{ topic_id: topicId, sort: nextSort(rows), ...base }} prepare={prepare} onCreated={(r) => nav(to(r))} />
      </div>
      <SortList
        table={table}
        pk="id"
        rows={rows}
        empty={empty}
        render={(r) => (
          <Link to={to(r)} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
            <div className="flex min-w-0 flex-1 items-center gap-3">{render(r)}</div>
            <span aria-hidden className="text-xl text-lilac">‹</span>
          </Link>
        )}
      />
    </>
  )
}

// صفحة تعديل عنصر جوه الموضوع
export function ChildPage({ table, fields = [], tab, name, sitePath, warning = 'العنصر هيتمسح من الموقع. مفيش رجوع.', children }: { table: string; fields?: FieldDef[] | ((t: Row) => FieldDef[]); tab: string; name: (r: Row) => string; sitePath?: (r: Row, site: string) => string; warning?: string; children?: (r: Row, site: string) => ReactNode }) {
  const { id } = useParams()
  const nav = useNavigate()
  const tp = useTopic()
  const q = useRow(table, 'id', Number(id))
  return (
    <Gate q={tp.q}>
      {() => (
        <Gate q={q}>
          {() => {
            const r = q.data!
            if (r.topic_id !== tp.id) return <ErrorBox message="العنصر ده مش في الموضوع ده" />
            const back = `${tp.base}?tab=${tab}`
            return (
              <>
                <Crumbs items={[tp.crumbs[0], [tp.crumbs[1][0], back], [name(r)]]} />
                {children ? (
                  children(r, tp.site)
                ) : (
                  <RecordEditor key={String(r.id)} table={table} pk="id" row={r} fields={typeof fields === 'function' ? fields(tp.t!) : fields} title={`✏️ ${name(r)}`} sitePath={sitePath?.(r, tp.site) ?? tp.site} />
                )}
                <DeleteZone table={table} pk="id" id={r.id as number} name={name(r)} warning={warning} onDeleted={() => nav(back)} />
              </>
            )
          }}
        </Gate>
      )}
    </Gate>
  )
}
