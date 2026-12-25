'use client'

import Link from 'next/link'
import { useRef, type ReactNode } from 'react'

export function HostButton({ className }: { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className={className} onClick={() => ref.current?.showModal()}>
        Host a jam {className && <i className="fa-solid fa-arrow-right ml-2" />}
      </button>
      <dialog
        ref={ref}
        className="fixed! inset-0 m-auto hidden! h-fit! max-w-[min(90vw,360px)] border! border-line! bg-surface p-6! text-left text-foreground backdrop:bg-black/70 open:block!"
        aria-label="Host a jam"
      >
        <h2 className="text-xl font-black">Host a jam</h2>
        <p className="my-4 text-sm font-medium text-muted">
          Hosting isn’t available yet. You can browse upcoming jams in the meantime.
        </p>
        <button
          className="bg-foreground px-4 py-2 text-sm font-bold text-ink"
          onClick={() => ref.current?.close()}
        >
          Close
        </button>
      </dialog>
    </>
  )
}

export function SectionHeading({
  title,
  icon,
  view,
  children,
}: {
  title: string
  icon: string
  view?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-3.5 flex min-h-7 items-center gap-3 sm:gap-5">
      <h2 className="flex min-w-0 items-center gap-2 text-lg font-black tracking-tight wrap-anywhere sm:gap-3 sm:text-[21px]">
        <i aria-hidden="true" className={`fa-solid fa-${icon} text-accent`} />
        {title}
      </h2>
      {children}
      <Link
        prefetch={false}
        href={view ? '/?view=' + view : '/'}
        className="ml-auto flex shrink-0 items-center gap-2 border border-white/50 px-2.5 py-1.5 text-xs font-bold hover:bg-foreground hover:text-ink"
      >
        {view ? 'See all' : 'Discover'}
        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </Link>
    </div>
  )
}

export const grid =
  'grid grid-cols-2 gap-x-gutter gap-y-6 sm:grid-cols-3 md:grid-cols-4 nav:grid-cols-3 lg:grid-cols-4 wide:grid-cols-5'
export const previewGrid =
  grid +
  ' max-sm:[&>:nth-child(n+3)]:hidden sm:max-md:[&>:nth-child(n+4)]:hidden md:max-nav:[&>:nth-child(n+5)]:hidden nav:max-lg:[&>:nth-child(n+4)]:hidden lg:max-wide:[&>:nth-child(n+5)]:hidden'
