import type { Jam } from '../jamData'
import { Button, SectionHeading } from './controls'
import { JamCard } from './jamCard'

type RowProps = { today: number; title: string; icon: string; items: Jam[] }

export function JamRow({ title, icon, items, today }: RowProps) {
  if (!items.length) return null

  return (
    <section aria-label={title} className="mt-7 md:mt-10">
      <SectionHeading title={title} icon={icon}>
        <div className="flex items-center gap-[7px] md:gap-[9px]">
          {[-1, 1].map((direction) => (
            <Button
              variant="icon"
              key={direction}
              aria-label={(direction < 0 ? 'Previous ' : 'Next ') + title}
            >
              <i
                className={direction < 0 ? 'fa-solid fa-chevron-left' : 'fa-solid fa-chevron-right'}
                aria-hidden="true"
              />
            </Button>
          ))}
        </div>
      </SectionHeading>

      <div className="grid [grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-gutter">
        {items.map((item) => (
          <JamCard key={item.id} item={item} today={today} />
        ))}
      </div>
    </section>
  )
}
