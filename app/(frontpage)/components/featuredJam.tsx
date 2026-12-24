import Link from 'next/link'

import type { Jam } from '../jamData'
import { container } from './controls'
import { JamInfo } from './jamInfo'

const heroOverlay = [
  'md:bg-[linear-gradient(90deg,#0b0d24ae,#0b0d2450_41%,transparent_62%),linear-gradient(0deg,#10112288,transparent_20%)]',
  'md:max-lg:bg-[linear-gradient(90deg,#0a092ade,#100f3355_48%,transparent_75%)]',
].join(' ')
export function FeaturedJam({ today, spotlight }: { today: number; spotlight: Jam[] }) {
  const item = spotlight[0]

  return (
    <section
      className={[
        container,
        'relative isolate flex min-h-[480px] items-end overflow-hidden bg-[#0c0c25]',
        'max-md:w-full! xs:min-h-[465px]',
        'md:min-h-[clamp(360px,27.5vw,396px)] md:items-center',
      ].join(' ')}
      aria-label="Featured jams"
    >
      <img
        key={item.id}
        className="absolute inset-0 -z-20 h-[68%] w-full object-cover object-[76%_35%] md:h-full md:object-[56%_35%] lg:object-[58%_35%] wide:object-[50%_20%]"
        src={item.banner_image || item.cover_image}
        alt=""
        fetchPriority="high"
      />

      <div
        aria-hidden="true"
        className={[
          'absolute inset-0 -z-10',
          'max-md:bg-[linear-gradient(0deg,#101127_0%,#101127_33%,#101127b8_49%,transparent_65%)]',
          heroOverlay,
        ].join(' ')}
      />

      <div
        className="px-[5%] pt-[205px] pb-14 max-md:w-full md:pt-12 md:pb-[52px]"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex items-center gap-1.5 text-xs leading-[normal] font-[950] tracking-[2.2px] text-gold uppercase md:gap-[9px] md:text-[13px] [&_i]:text-base">
          <i className="fa-solid fa-star" aria-hidden="true" /> Featured Jam
        </div>

        <h1
          className={[
            'my-[7px] text-[clamp(36px,9.6vw,54px)] leading-[1.1] wrap-anywhere',
            'font-[1000] tracking-[-.04em] text-white',
            'md:mt-3.5 md:mb-[9px] md:text-[6vw] nav:text-[4.7vw] lg:text-[clamp(44px,4.3vw,72px)]',
          ].join(' ')}
        >
          {item.name}
        </h1>
        <p className="leading-normal text-balance text-[#e1e2f4] max-xs:min-h-[3em] md:text-[clamp(17px,1.35vw,20px)] md:max-lg:max-w-[300px]">
          {item.short_description}
        </p>
        <JamInfo item={item} today={today} />

        <div className="flex items-center gap-3">
          <Link
            href={`/jams/${item.slug}`}
            className="inline-flex min-h-[46px] min-w-[140px] items-center justify-center gap-3 bg-gold text-base! font-black text-ink hover:bg-gold-hover md:min-h-12! md:min-w-[152px] md:gap-4! [&_i]:transition-transform hover:[&_i]:translate-x-[3px]"
          >
            See More <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </Link>
          <button
            disabled
            className={[
              'grid size-11 place-items-center border border-[#cbc7ff66] bg-white/5',
              'hover:bg-[#363359] hover:text-bright',
              'aria-pressed:border-gold aria-pressed:text-gold md:size-12',
            ].join(' ')}
            aria-label={'Bookmark ' + item.name}
          >
            <i className="fa-regular fa-bookmark" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className={[
          'absolute right-1/2 bottom-1.5 flex translate-x-1/2 px-0.5',
          'md:right-6 md:bottom-[18px] md:translate-x-0 md:bg-[#100f26c9]',
          '[&>button]:grid [&>button]:h-[42px] [&>button]:w-[35px]',
          '[&>button]:place-items-center [&>button]:text-[13px]',
          'md:[&>button]:h-[38px]',
          'pointer-coarse:[&>button]:min-h-11 [&>button:hover]:text-gold',
        ].join(' ')}
      >
        <button disabled aria-label="Previous featured jam">
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
        </button>
        {spotlight.map((jam, i) => (
          <button
            disabled
            className="w-[25px]! before:h-1 before:w-[19px] before:bg-white/37 hover:before:bg-white aria-pressed:before:bg-gold"
            key={jam.id}
            aria-label={'Feature ' + jam.name}
            aria-pressed={i === 0}
          />
        ))}
        <button disabled aria-label="Next featured jam">
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
