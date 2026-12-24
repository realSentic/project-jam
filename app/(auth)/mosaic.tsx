'use client'

import { motion, useReducedMotion, useMotionValue, useAnimationFrame } from 'motion/react'
import { useState } from 'react'

export function Mosaic({ images }: { images: string[] }) {
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)

  const y = useMotionValue('0%')
  useAnimationFrame((_, delta) => {
    if (!reduced && !paused) y.set(`${(parseFloat(y.get()) - delta / 2500) % 50}%`)
  })

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 isolate -z-10 overflow-hidden max-nav:h-[26svh]"
      >
        <div className="absolute top-1/2 left-[30%] w-[max(110vw,145vh,1050px)] -translate-x-1/2 -translate-y-1/4 -rotate-12">
          <motion.div style={{ y }}>
            {[0, 1].map((copy) => (
              <div key={copy} className="grid grid-cols-5 gap-[1vw] pb-[1vw]">
                {Array.from({ length: 55 }, (_, i) => (
                  <img
                    key={i}
                    alt=""
                    className="aspect-[1.58] w-full object-cover"
                    src={images[i % images.length]}
                  />
                ))}
              </div>
            ))}
          </motion.div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#10111ef5,transparent_50%,#12121d)] nav:bg-[linear-gradient(90deg,transparent_12%,#12121d12_27%,#12121da8_46%,#12121d_59%),linear-gradient(180deg,#10111ef5,#10111e10_25%,transparent_70%,#10111eaa)]" />
      </div>
      {!reduced && (
        <button
          className="absolute top-[15svh] left-5 grid size-11 place-items-center border border-white/20 bg-night/80 hover:text-gold nav:top-auto nav:bottom-8 nav:left-10"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play background' : 'Pause background'}
        >
          <i className={paused ? 'fa-solid fa-play' : 'fa-solid fa-pause'} aria-hidden="true" />
        </button>
      )}
    </>
  )
}
