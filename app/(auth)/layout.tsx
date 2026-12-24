import Link from 'next/link'
import type { ReactNode } from 'react'

import { Logo } from '../(frontpage)/components/navigation'
import { loadJams } from '../lib/jamQueries'
import { Mosaic } from './mosaic'

export const dynamic = 'force-dynamic'

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const jams = await loadJams(Date.now()).catch(() => [])
  const covers = jams.slice(0, 15).map((jam) => jam.cover_image)
  const images = Array.from(
    new Set([
      ...covers,
      ...[6, 2, 8, 0, 3, 5, 1, 11, 9, 4, 7, 12, 13, 10, 15].map(
        (id) => `/assets/images/jams/${id}.webp`,
      ),
    ]),
  )

  return (
    <main className="relative isolate flex min-h-svh flex-col justify-center px-6 pt-[max(27svh,140px)] pb-12 nav:py-24 nav:pr-[8%]">
      <Mosaic images={images} />
      <header className="absolute inset-x-5 top-6 flex items-center justify-between nav:inset-x-10 nav:top-8">
        <Logo />
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 text-sm font-extrabold hover:text-gold md:text-[15px]"
        >
          <i className="fa-solid fa-arrow-left text-sm" aria-hidden="true" />
          Back to home
        </Link>
      </header>

      <div className="mx-auto w-full max-w-[395px] nav:mr-0 nav:w-[40vw]">{children}</div>
    </main>
  )
}
