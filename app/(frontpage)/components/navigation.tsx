'use client'

import Link from 'next/link'
import { useRef, useState, type ReactNode } from 'react'
import { AccountNav } from './accountNav'
import { HostButton } from './controls'

export function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 text-[17px] font-black tracking-tight sm:text-[21px]"
    >
      <img alt="" src="/assets/icons/icon.svg" width={34} height={32} className="w-7 sm:w-[34px]" />
      <span className="-skew-x-12">Project Jam</span>
    </Link>
  )
}

export function Header({
  detail = false,
  sidebar,
  query = '',
  categories = false,
}: {
  detail?: boolean
  sidebar?: ReactNode
  query?: string
  categories?: boolean
}) {
  const drawer = useRef<HTMLDialogElement>(null)
  const [search, setSearch] = useState(false)
  const links = (
    <>
      <Link href="/" aria-current={!detail && !categories ? 'page' : undefined}>
        Discover
      </Link>
      <Link href="/?view=categories" aria-current={categories ? 'page' : undefined}>
        Categories
      </Link>
      <HostButton />
    </>
  )
  return (
    <header className="sticky top-0 z-40 flex h-navbar items-center gap-2 border-b border-line bg-night px-3 sm:gap-4 sm:px-5 nav:gap-0 nav:px-0">
      <button
        className="grid size-8 place-items-center nav:hidden"
        aria-label="Open menu"
        onClick={() => drawer.current?.showModal()}
      >
        <i className="fa-solid fa-bars" />
      </button>
      <dialog
        ref={drawer}
        aria-label="Navigation"
        className="m-0 h-dvh max-h-none w-72 bg-surface text-foreground backdrop:bg-black/70"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <Logo />
          <button
            className="size-9"
            aria-label="Close menu"
            onClick={() => drawer.current?.close()}
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div
          onClick={(event) => {
            if ((event.target as Element).closest('a')) drawer.current?.close()
          }}
        >
          <nav className="grid gap-4 border-y border-line p-5 text-left text-sm [&_button]:text-left">
            {links}
            <Link href="/sign-in" className="xs:hidden">
              Log in
            </Link>
          </nav>
          {sidebar}
        </div>
      </dialog>
      <div className="nav:w-sidebar nav:pl-6">
        <Logo />
      </div>
      <nav className="hidden h-full items-center gap-[clamp(20px,2.7vw,48px)] pl-6 text-sm font-extrabold nav:flex [&>*]:flex [&>*]:h-full [&>*]:items-center [&>*]:border-b-[3px] [&>*]:border-transparent [&>*]:pt-[3px] [&>*:hover]:text-bright [&>[aria-current]]:border-accent">
        {links}
      </nav>
      <button
        className="ml-auto size-8 md:hidden"
        aria-label="Toggle search"
        aria-expanded={search}
        onClick={() => setSearch(!search)}
      >
        <i className="fa-solid fa-magnifying-glass" />
      </button>
      <form
        role="search"
        action="/"
        className={`${search ? 'flex' : 'hidden'} items-center border border-white/30 bg-surface text-[13px] max-md:absolute max-md:inset-x-2 max-md:top-full max-md:shadow-lg md:mr-5 md:ml-auto md:flex md:w-[min(22vw,340px)]`}
      >
        <button className="size-8 shrink-0" aria-label="Search">
          <i className="fa-solid fa-magnifying-glass" />
        </button>
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search jams or people"
          aria-label="Search jams, tags and people"
          className="h-10 min-w-0 flex-1 pr-2 font-medium placeholder:text-muted md:h-8"
        />
      </form>
      <div className="nav:pr-6">
        <AccountNav />
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="mx-auto mt-10 flex w-full items-center gap-5 border-t border-line py-6 text-xs text-muted">
      <span className="mr-auto">© Project Jam</span>
      <Link href="/?view=all">Browse jams</Link>
      <a href="#">
        Back to top <i className="fa-solid fa-arrow-up ml-1" />
      </a>
    </footer>
  )
}
