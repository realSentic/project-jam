import Link from 'next/link'
import type { TagCount } from '../jamData'
import { SectionHeading, grid, previewGrid } from './controls'
import { TagIcon } from './tagIcon'

export function Categories({ tags, all = false }: { tags: TagCount[]; all?: boolean }) {
  return (
    <section id="categories">
      <SectionHeading
        title="Categories"
        icon="table-cells-large"
        view={all ? undefined : 'categories'}
      />
      <div className={all ? grid : previewGrid}>
        {(all ? tags : tags.slice(0, 5)).map(({ name, count }) => (
          <Link
            prefetch={false}
            key={name}
            href={'/?tag=' + encodeURIComponent(name)}
            className="flex min-h-18 items-center gap-2 border border-white/25 bg-surface px-2 py-3 hover:border-accent hover:bg-raised xl:gap-3 xl:px-[7%]"
          >
            <TagIcon name={name} />
            <div>
              <h3 className="text-[13px] leading-tight font-extrabold wrap-anywhere wide:text-sm">
                {name}
              </h3>
              <p className="mt-1 text-xs font-medium text-muted">
                {count} {count === 1 ? 'jam' : 'jams'}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
