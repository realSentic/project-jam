import type { TagCount } from '../jamData'
import { Button, SectionHeading } from './controls'

const icons: Record<string, string> = {
  'Beginner Friendly': 'fa-seedling text-[#96dfcd]',
  '48 Hour': 'fa-stopwatch text-gold',
  Solo: 'fa-user text-accent',
  'Pixel Art': 'fa-chess-rook text-accent',
  Cozy: 'fa-mug-hot text-gold',
}

export function Categories({ tags }: { tags: TagCount[] }) {
  const visible = tags.slice(0, 3)

  return (
    <section id="categories" className="mt-7 scroll-mt-32 md:mt-10 nav:scroll-mt-24">
      <SectionHeading title="Categories" icon="table-cells-large">
        <Button variant="link">
          See more
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </Button>
      </SectionHeading>

      <div className="grid gap-gutter wide:grid-cols-3">
        {visible.map(({ name, count }) => (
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
              className={`fa-solid row-span-2 min-w-8 text-center text-[25px] ${icons[name] ?? 'fa-tag text-accent'}`}
              aria-hidden="true"
            />
            <strong className="text-[clamp(18px,1.4vw,21px)] font-[850] tracking-[-.4px]">
              {name}
            </strong>
            <span className="col-start-2 text-sm leading-[normal] text-muted">
              {count} {count === 1 ? 'jam' : 'jams'}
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
