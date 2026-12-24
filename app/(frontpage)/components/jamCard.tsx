'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'

import { isLive, type Jam } from '../jamData'
import { JamDate, JamGenre } from './jamInfo'

export function JamCard({ item, today }: { item: Jam; today: number }) {
  const reduced = useReducedMotion()

  return (
    <motion.article
      className={[
        'group relative flex min-w-0 flex-col bg-surface wrap-anywhere inset-ring inset-ring-line',
        'transition [--pad:14px]',
        'focus-within:bg-raised focus-within:inset-ring-accent/45',
        'hover:bg-raised hover:inset-ring-accent/45',
        'motion-reduce:transition-none md:[--pad:clamp(16px,1.4vw,21px)]',
      ].join(' ')}
      whileHover="hover"
    >
      <div className="relative overflow-hidden">
        <motion.img
          src={item.cover_image}
          alt=""
          loading={isLive(item, today) ? 'lazy' : 'eager'}
          className="aspect-[1.85] max-h-56 w-full object-cover sm:aspect-2/1"
          variants={{ hover: { scale: reduced ? 1 : 1.035 } }}
          transition={{ duration: 0.3 }}
        />

        {isLive(item, today) && (
          <span
            className={[
              'absolute top-[11px] left-[11px] flex items-center gap-1.5',
              'bg-[#0c1024ed] px-[9px] py-[5px] text-[11px]',
              'font-[950] tracking-[1px] text-[#beffeb] uppercase',
              'before:size-[7px] before:bg-[#65e3b7]',
            ].join(' ')}
          >
            Live
          </span>
        )}
      </div>

      <div className="px-(--pad) pt-[17px] pb-[18px]">
        <JamDate item={item} today={today} compact />

        <h3 className="text-[clamp(19px,1.55vw,23px)] leading-[1.22] font-black tracking-[-.03em]">
          <Link
            href={`/jams/${item.slug}`}
            className="after:absolute after:inset-0 hover:text-bright"
          >
            {item.name}
          </Link>
        </h3>

        <p className="mt-[7px] text-[15px] leading-[1.45] font-[550] text-pretty text-[#c0c0d2]">
          {item.short_description}
        </p>
      </div>

      <div className="mx-(--pad) mt-auto flex flex-wrap items-center justify-between gap-1.5 border-t border-line pt-[13px] pb-[15px]">
        <JamGenre item={item} compact />

        <button
          disabled
          className={[
            'pointer-events-none flex min-h-9 min-w-[68px] items-center justify-center gap-1.5',
            'bg-gold/6 px-[9px] text-[15px] font-black text-gold',
            'inset-ring inset-ring-gold/40',
            'hover:bg-gold hover:text-ink focus-visible:bg-gold focus-visible:text-ink',
            'md:min-w-[82px] md:px-[13px] pointer-coarse:min-h-10',
          ].join(' ')}
          aria-label={'Join ' + item.name}
        >
          Join
        </button>
      </div>

      <button
        disabled
        className={[
          'absolute top-2.5 right-2.5 grid size-[34px] place-items-center',
          'border border-white/20 bg-[#0c0e20da] text-white transition!',
          'group-focus-within:opacity-100! group-hover:opacity-100!',
          'hover:bg-gold hover:text-ink aria-pressed:bg-gold aria-pressed:text-ink',
          'pointer-coarse:size-10',
          '[@media(hover:hover)_and_(pointer:fine)]:opacity-0',
        ].join(' ')}
        aria-label={'Bookmark ' + item.name}
      >
        <i className="fa-regular fa-bookmark" aria-hidden="true" />
      </button>
    </motion.article>
  )
}
