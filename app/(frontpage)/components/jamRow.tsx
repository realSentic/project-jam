import type { Jam } from '../jams'
import { Button, SectionHeading } from './controls'
import { JamCard } from './jamCard'

type RowProps = { today: number; title: string; icon: string; items: Jam[] }

export function JamRow({ title, icon, items, today }: RowProps) {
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

      <div
        className={[
          'relative grid snap-x snap-mandatory [scrollbar-width:none]',
          'auto-cols-[75%] grid-flow-col gap-gutter overflow-x-hidden motion-safe:scroll-smooth',
          'max-sm:-mr-[5.55%] max-sm:scroll-pr-[5vw] max-sm:pr-[5%]',
          'sm:auto-cols-[calc((100%+var(--spacing-gutter))/var(--count)-var(--spacing-gutter))]',
          'sm:[--count:2] md:[--count:3] nav:[--count:2] xl:[--count:3] min-[1300px]:[--count:4]',
        ].join(' ')}
      >
        {items.map((item) => (
          <JamCard key={item.id} item={item} today={today} />
        ))}
      </div>
    </section>
  )
}
