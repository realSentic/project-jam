'use client'

import { motion, useReducedMotion } from 'motion/react'

import type { Jam } from '../jams'
import { JamDate, Participants } from './jamInfo'

export function JamCard({ item, today }: { item: Jam; today: number }) {
  const reduced = useReducedMotion()

  return (
    <motion.article
      className={[
        'group relative flex snap-start flex-col bg-surface inset-ring inset-ring-line',
        'transition [--pad:14px]',
        'focus-within:bg-raised focus-within:inset-ring-accent/45',
        'hover:bg-raised hover:inset-ring-accent/45',
        'motion-reduce:transition-none md:[--pad:clamp(16px,1.4vw,21px)]',
      ].join(' ')}
      whileHover="hover"
    >
      <div className="relative overflow-hidden">
        <motion.img
          src={item.art}
          alt=""
          loading={item.start < 0 ? 'lazy' : 'eager'}
          className="aspect-[1.85] w-full object-cover sm:aspect-2/1"
          variants={{ hover: { scale: reduced ? 1 : 1.035 } }}
          transition={{ duration: 0.3 }}
        />

        {item.start < 0 && (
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
          {item.name}
        </h3>

        <p className="mt-[7px] text-[15px] leading-[1.45] font-[550] text-pretty text-[#c0c0d2]">
          {item.prompt}
        </p>
      </div>

      <div className="mx-(--pad) mt-auto flex flex-wrap items-center justify-between gap-1.5 border-t border-line pt-[13px] pb-[15px]">
        <Participants item={item} compact />

        <button
          disabled
          className={[
            'relative flex min-h-9 min-w-[68px] items-center justify-center gap-1.5',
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
