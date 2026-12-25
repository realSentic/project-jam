import Link from 'next/link'
import type { Jam } from '../jamData'
import { JamDate, JamInfo } from './jamInfo'

export type CardActions = { today: number; saved: string[]; toggle: (id: string) => void }

export function JamCard({ item, today, saved, toggle }: CardActions & { item: Jam }) {
  const bookmarked = saved.includes(item.id)
  return (
    <article className="group relative min-w-0">
      <div className="aspect-video overflow-hidden bg-surface">
        <img
          alt=""
          loading="lazy"
          src={item.cover_image}
          className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
      </div>
      <JamDate item={item} today={today} />
      <div className="mt-1 flex items-start justify-between gap-1">
        <h3 className="text-[15px] leading-tight font-extrabold tracking-tight wrap-anywhere group-hover:text-bright xl:text-base">
          <Link className="after:absolute after:inset-0" href={'/jams/' + item.slug}>
            {item.name}
          </Link>
        </h3>
        <button
          className="relative -m-2 grid size-9 shrink-0 place-items-center text-sm hover:text-bright aria-pressed:text-accent"
          aria-pressed={bookmarked}
          aria-label={'Bookmark ' + item.name}
          onClick={() => toggle(item.id)}
        >
          <i className={(bookmarked ? 'fa-solid' : 'fa-regular') + ' fa-bookmark'} />
        </button>
      </div>
      <div className="mt-1 text-xs font-medium text-muted">
        <JamInfo item={item} />
      </div>
    </article>
  )
}
