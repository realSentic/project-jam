import { categories, jams } from '../jams'
import { Button, SectionHeading } from './controls'

const icons = [
  'fa-seedling text-[#96dfcd]',
  'fa-stopwatch text-gold',
  'fa-user text-accent',
  'fa-chess-rook text-[#96dfcd]',
  'fa-mug-hot text-gold',
  'fa-compass text-accent',
]

export function Categories() {
  const visible = categories.slice(0, 3)

  return (
    <section id="categories" className="mt-7 scroll-mt-6 md:mt-10">
      <SectionHeading title="Categories" icon="table-cells-large">
        <Button variant="link">
          See more
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </Button>
      </SectionHeading>

      <div className="grid gap-gutter wide:grid-cols-3">
        {visible.map((name, i) => (
          <button
            disabled
            key={name}

            className={[
              'group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-[3px]',
              'border border-line bg-surface p-4 text-left',
              'hover:border-accent/45 hover:bg-raised',
              'max-nav:px-5 lg:gap-x-[18px] lg:p-6',
            ].join(' ')}
          >
            <i
              className={`fa-solid row-span-2 min-w-8 text-center text-[25px] ${icons[i]}`}
              aria-hidden="true"
            />
            <strong className="text-[clamp(18px,1.4vw,21px)] font-[850] tracking-[-.4px]">
              {name}
            </strong>
            <span className="col-start-2 text-sm leading-[normal] text-muted">
              {jams.filter((item) => item.categories.includes(name)).length} jams
            </span>
            <i
              className={[
                'fa-solid fa-arrow-right col-start-3 row-start-1 row-end-3 text-[15px] text-muted',
                'motion-safe:transition-transform motion-safe:group-hover:translate-x-[3px]',
              ].join(' ')}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </section>
  )
}
