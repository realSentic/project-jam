import Link from 'next/link'
import { dates, endsIn, isLive, type Jam } from '../jamData'

export function JamDate({ item, today }: { item: Jam; today: number }) {
  const live = isLive(item, today)
  return (
    <time
      dateTime={live ? item.ends_at : item.starts_at}
      className="mt-2 flex items-center gap-1.5 text-[12px] font-bold text-bright"
    >
      <i className={live ? 'fa-regular fa-clock' : 'fa-regular fa-calendar'} aria-hidden />
      {live ? endsIn(item, today) : dates(item)}
    </time>
  )
}

export function JamInfo({ item, featured = false }: { item: Jam; featured?: boolean }) {
  return (
    <span className="flex min-w-0 items-baseline gap-1.5">
      <span className="capitalize">{item.jam_type}</span>
      {item.hostName && item.hostUsername && (
        <>
          <span>·</span>
          <Link
            href={'/profile/u/' + item.hostUsername}
            prefetch={false}
            className="relative truncate hover:text-bright hover:underline"
          >
            {featured ? 'Hosted by' : 'by'} {item.hostName}
          </Link>
        </>
      )}
    </span>
  )
}
