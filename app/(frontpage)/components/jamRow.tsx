import type { ReactNode } from 'react'
import type { Jam } from '../jamData'
import { SectionHeading, grid, previewGrid } from './controls'
import { JamCard, type CardActions } from './jamCard'

type Props = CardActions & {
  title: string
  icon: string
  items: Jam[]
  view?: string
  children?: ReactNode
  note?: string
}
export function JamRow({ title, icon, items, view, children, note, ...actions }: Props) {
  return (
    <section>
      <SectionHeading title={title} icon={icon} view={view}>
        {children}
      </SectionHeading>
      {note && <p className="-mt-1 mb-4 text-xs text-muted">{note}</p>}
      {items.length ? (
        <div className={view ? previewGrid : grid}>
          {(view ? items.slice(0, 5) : items).map((item) => (
            <JamCard key={item.id} item={item} {...actions} />
          ))}
        </div>
      ) : (
        <p className="py-5 text-sm text-muted">
          {title === 'Saved' ? 'Bookmark a jam to save it in this browser.' : 'No matching jams.'}
        </p>
      )}
    </section>
  )
}
