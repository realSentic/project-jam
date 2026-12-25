import Link from 'next/link'
import { useState } from 'react'
import { dates, type Jam } from '../jamData'
import { JamInfo } from './jamInfo'

export function FeaturedJam({ spotlight }: { spotlight: Jam[] }) {
  const [index, setIndex] = useState(0)
  const item = spotlight[index % spotlight.length]
  return (
    <section
      aria-label="Featured jams"
      className="relative isolate flex min-h-60 items-end overflow-hidden bg-surface p-5 sm:min-h-[clamp(240px,20vw,355px)] sm:p-[2.5%]"
    >
      <img
        key={item.id}
        src={item.banner_image || item.cover_image}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 size-full object-cover object-[70%_45%]"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#090718cf,transparent_80%),linear-gradient(90deg,#070519af,transparent_75%)] sm:bg-[linear-gradient(15deg,#090718e8,transparent_62%),linear-gradient(90deg,#09071860,transparent_70%)]" />
      <div aria-live="polite" aria-atomic="true" className="min-w-0 text-white sm:max-w-[75%]">
        <div className="flex items-center gap-2 text-[10px] font-black tracking-[.14em] uppercase">
          <span className="text-base">✦</span> Featured jam
        </div>
        <h1 className="my-1 text-[clamp(28px,2.6vw,46px)] leading-[1.1] font-black tracking-tight wrap-anywhere">
          {item.name}
        </h1>
        <div className="mb-4 flex flex-wrap items-center gap-x-2 text-xs sm:text-sm">
          {dates(item)} <span>·</span>
          <JamInfo item={item} featured />
        </div>
        <Link
          href={'/jams/' + item.slug}
          className="inline-flex items-center gap-3 bg-foreground px-4 py-2 text-sm font-black text-ink hover:bg-bright"
        >
          View jam <i className="fa-solid fa-arrow-right" aria-hidden />
        </Link>
      </div>
      {spotlight.length > 1 && (
        <div className="absolute right-4 bottom-4 flex gap-2">
          {[-1, 1].map((step) => (
            <button
              key={step}
              aria-label={(step === 1 ? 'Next' : 'Previous') + ' featured jam'}
              className="grid size-9 place-items-center border border-white/50 bg-black/65 text-sm hover:bg-foreground hover:text-ink"
              onClick={() => setIndex((index + step + spotlight.length) % spotlight.length)}
            >
              <i className={'fa-solid fa-chevron-' + (step === 1 ? 'right' : 'left')} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
