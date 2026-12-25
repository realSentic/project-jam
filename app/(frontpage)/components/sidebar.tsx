import Link from 'next/link'
import type { TagCount } from '../jamData'

const browse = [
  ['all', 'All Jams', 'layer-group'],
  ['upcoming', 'Upcoming', 'calendar-days'],
  ['live', 'Happening Now', 'tower-broadcast'],
  ['trending', 'Trending', 'fire-flame-curved'],
]
const row =
  'flex min-h-10 items-center gap-3 border-l-[3px] border-transparent px-3 hover:bg-white/5 aria-[current]:border-accent aria-[current]:bg-accent/20 aria-[current]:[&_i]:text-accent'
export function Sidebar({ tags, view, tag }: { tags: TagCount[]; view: string; tag: string }) {
  return (
    <nav
      aria-label="Jam filters"
      className="space-y-5 px-3 py-6 text-sm font-bold [&_h2]:mb-2.5 [&_h2]:px-3 [&_h2]:text-[11px] [&_h2]:font-extrabold [&_h2]:tracking-widest [&_h2]:text-muted [&_h2]:uppercase [&_section+section]:border-t [&_section+section]:border-line [&_section+section]:pt-5"
    >
      <section>
        <h2>Browse</h2>
        {browse.map(([id, name, icon]) => (
          <Link
            key={id}
            className={row}
            prefetch={false}
            href={'/?view=' + id}
            aria-current={(view || 'all') === id ? 'page' : undefined}
          >
            <span className="w-5 text-center">
              <i aria-hidden className={'fa-solid fa-' + icon} />
            </span>
            {name}
          </Link>
        ))}
      </section>
      {!!tags.length && (
        <section>
          <h2>Popular tags</h2>
          {tags.slice(0, 5).map(({ name, count }) => (
            <Link
              key={name}
              prefetch={false}
              className={row}
              href={'/?tag=' + encodeURIComponent(name)}
              aria-current={tag === name ? 'page' : undefined}
            >
              <span className="text-base text-muted">#</span>
              <span className="truncate">{name}</span>
              <span className="ml-auto text-xs font-medium text-muted">{count}</span>
            </Link>
          ))}
        </section>
      )}
      <section>
        <h2>My jams</h2>
        <Link
          className={row}
          href="/?view=saved"
          prefetch={false}
          aria-current={view === 'saved' ? 'page' : undefined}
        >
          <i className="fa-regular fa-bookmark" />
          Saved
        </Link>
        <span className={row + ' text-muted'} title="Registration is not yet available">
          <i className="fa-solid fa-user-group" />
          Joined <small className="ml-auto font-medium">Soon</small>
        </span>
      </section>
    </nav>
  )
}
