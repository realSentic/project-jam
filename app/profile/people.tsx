import Link from 'next/link'
import type { Person } from '../lib/profileQueries'
import { Artwork } from './artwork'

export function People({ people }: { people: Person[] | null }) {
  if (!people) return <p role="alert">Couldn’t search profiles. Please try again.</p>
  if (!people.length) return null
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-xl font-black">
        <i aria-hidden className="fa-solid fa-user-group text-accent" />
        People
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 wide:grid-cols-3">
        {people.map((person) => (
          <Link
            key={person.username}
            href={'/profile/u/' + person.username}
            className="flex min-w-0 items-center gap-3 border border-line bg-surface p-3 hover:border-accent hover:bg-raised"
          >
            <div className="size-12 shrink-0">
              <Artwork url={person.avatar_url} />
            </div>
            <div className="min-w-0">
              <div className="truncate font-extrabold">{person.display_name}</div>
              <div className="truncate text-sm text-muted">@{person.username}</div>
            </div>
            <i aria-hidden className="fa-solid fa-arrow-right ml-auto text-bright" />
          </Link>
        ))}
      </div>
    </section>
  )
}
