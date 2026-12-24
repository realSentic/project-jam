import { dates, endsIn, isLive, type Jam } from '../jamData'

type DateProps = { item: Jam; today: number }
type GenreProps = { item: Jam }

export function JamDate({ item, today, compact = false }: DateProps & { compact?: boolean }) {
  const current = isLive(item, today) && compact

  const color = current ? 'text-[#95e5cf]' : 'text-bright'

  return (
    <span
      className={
        compact
          ? `mb-[7px] flex items-center gap-[7px] text-[13px] leading-[1.4] font-[750] ${color}`
          : 'flex items-center gap-2 max-xs:gap-1'
      }
    >
      <i
        className={current ? 'fa-solid fa-clock' : 'fa-solid fa-calendar-days'}
        aria-hidden="true"
      />
      {current ? endsIn(item, today) : dates(item)}
    </span>
  )
}

export function JamGenre({ item, compact = false }: GenreProps & { compact?: boolean }) {
  return (
    <span
      className={
        compact
          ? 'flex items-center gap-2 text-sm leading-[normal] font-bold whitespace-nowrap text-[#c9c8db] [&_i]:text-[13px] [&_i]:text-[#a5a4c1]'
          : 'flex items-center gap-2 border-l border-white/25 pl-2 max-xs:gap-1 xs:pl-3 nav:pl-5'
      }
    >
      <i className="fa-solid fa-gamepad" aria-hidden="true" />
      {item.genres[0]?.name ?? 'Open genre'}
    </span>
  )
}

export function JamInfo({ item, today }: DateProps) {
  const spacing = 'mt-[15px] mb-5 text-[13px] xs:text-sm md:mt-[19px] md:mb-[29px] nav:text-base'

  return (
    <div
      className={`flex flex-wrap items-center gap-2 font-[750] text-[#f5f3ff] xs:gap-x-3 nav:gap-x-5 [&_i]:text-bright ${spacing}`}
    >
      <JamDate item={item} today={today} />
      <JamGenre item={item} />
    </div>
  )
}
