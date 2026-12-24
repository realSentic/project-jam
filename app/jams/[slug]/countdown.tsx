'use client'

import { useEffect, useState } from 'react'

type CountdownProps = {
  initialNow: number
  start: number
  end: number
  votingEnd: number | null
  registrationDeadline: number | null
}

const units = ['Days', 'Hours', 'Minutes', 'Seconds']

function splitTime(remaining: number) {
  const seconds = Math.ceil(remaining / 1000)
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
}

export function Countdown({
  initialNow,
  start,
  end,
  votingEnd,
  registrationDeadline,
}: CountdownProps) {
  const [now, setNow] = useState(initialNow)
  const closed = now >= (votingEnd ?? end)

  useEffect(() => {
    if (closed) return

    // Read the absolute time again after a background tab resumes.
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [closed])

  if (closed)
    return <p className="mt-7 text-center font-extrabold text-bright">This jam has ended</p>

  const label =
    now < start ? 'Submissions begin in' : now < end ? 'Submissions end in' : 'Voting ends in'
  const target = now < start ? start : now < end ? end : (votingEnd ?? end)
  const values = splitTime(target - now)
  const registrationOpen = now < (registrationDeadline ?? end)

  return (
    <section aria-label="Jam countdown" className="mx-auto mt-7 max-w-[560px]">
      <h2 className="mb-2.5 flex items-center justify-center gap-2 text-sm font-extrabold text-bright">
        <i className="fa-regular fa-clock" aria-hidden="true" />
        {label}
      </h2>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div
          role="timer"
          aria-label={label}
          className="grid flex-1 grid-cols-4 items-center divide-x divide-white/15 border border-line bg-surface py-3"
        >
          {units.map((unit, index) => (
            <div className="flex flex-col items-center gap-1" key={unit}>
              <span className="text-[26px] leading-none font-black tabular-nums md:text-[30px]">
                {String(values[index]).padStart(2, '0')}
              </span>
              <span className="text-xs font-bold text-muted">{unit}</span>
            </div>
          ))}
        </div>

        {registrationOpen && (
          <button
            type="button"
            disabled
            title="Registration is not available yet"
            className="inline-flex min-h-12 items-center justify-center gap-3 bg-gold px-7 text-lg font-black text-ink"
          >
            Join Jam <i className="fa-solid fa-arrow-right text-sm" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  )
}
