import { categories, jams } from '../jams'

const links = [
  ['All Jams', 'layer-group'],
  ['Upcoming', 'calendar-days'],
  ['Happening Now', 'fire-flame-curved'],
  ['Saved', 'bookmark'],
  ['Joined', 'user-group'],
] as const

const tags = categories
  .map((name) => ({ name, count: jams.filter((jam) => jam.categories.includes(name)).length }))
  .sort((a, b) => b.count - a.count)

const row = [
  'flex min-h-10 w-full items-center gap-3 border-l-[3px] border-transparent px-3 text-left text-[15px] font-bold',
  'text-[#d5d5e7] hover:bg-white/5 hover:text-white',
  'aria-pressed:border-gold aria-pressed:bg-[#302b49] aria-pressed:text-white',
].join(' ')

export function Sidebar() {
  return (
    <aside id="sidebar" className="hidden bg-[#181825] nav:block nav:border-r nav:border-line">
      <nav
        aria-label="Jam filters"
        className="sticky top-navbar space-y-6 px-3 py-6 nav:max-h-[calc(100dvh-var(--spacing-navbar))] nav:overflow-y-auto [&_h2]:mb-2 [&_h2]:px-4 [&_h2]:text-xs [&_h2]:font-black [&_h2]:tracking-[.14em] [&_h2]:text-muted [&_h2]:uppercase"
      >
        <section>
          <h2>Browse</h2>
          {links.slice(0, 3).map(([name, icon]) => (
            <button disabled key={name} className={row} aria-pressed={name === 'All Jams'}>
              <i
                className={`fa-solid fa-${icon} min-w-5 text-center text-accent`}
                aria-hidden="true"
              />
              {name}
            </button>
          ))}
        </section>

        <section className="border-t border-line pt-5">
          <h2>Popular tags</h2>
          {tags.map(({ name, count }) => (
            <button disabled key={name} className={row}>
              <i className="fa-solid fa-hashtag text-xs text-accent" aria-hidden="true" />
              {name}
              <span className="ml-auto text-xs text-muted">{count}</span>
            </button>
          ))}
        </section>

        <section className="border-t border-line pt-5">
          <h2>My jams</h2>
          {links.slice(3).map(([name, icon]) => (
            <button disabled key={name} className={row}>
              <i
                className={`fa-solid fa-${icon} min-w-5 text-center text-accent`}
                aria-hidden="true"
              />
              {name}
              <span className="ml-auto text-xs text-muted">0</span>
            </button>
          ))}
        </section>
      </nav>
    </aside>
  )
}
