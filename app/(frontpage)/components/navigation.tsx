import { container } from './controls'

function Logo({ footer = false }: { footer?: boolean }) {
  const size = footer
    ? 'text-[19px] md:text-[22px] [&_i]:text-[24px] md:[&_i]:text-[28px]'
    : 'text-[18px] xs:text-[22px] sm:text-[24px] wide:text-[26px] [&_i]:text-[22px] xs:[&_i]:text-[28px] sm:[&_i]:text-[32px]'

  return (
    <span
      className={`flex items-center gap-1 font-[1000] tracking-[-1.15px] whitespace-nowrap text-white xs:gap-[7px] sm:gap-2.5 ${size}`}
    >
      <i className="fa-solid fa-gamepad text-[#d4c5ff]" aria-hidden="true" />
      <span>
        Project <strong className="font-[1000] text-gold">Jam</strong>
      </span>
    </span>
  )
}

const navItem =
  'flex h-full items-center border-b-[3px] border-transparent pt-[3px] hover:text-white aria-pressed:border-gold aria-pressed:text-white'

export function Header() {
  return (
    <header id="home" className="sticky top-0 z-30 border-b border-line bg-[#191927] nav:h-navbar">
      <div className="flex min-h-16 flex-wrap items-center gap-2 px-[4%] py-3 nav:h-full nav:flex-nowrap nav:gap-4 nav:px-6 nav:py-0 xl:gap-6 wide:gap-9">
        <button
          disabled
          className="grid size-9 place-items-center text-bright hover:bg-raised nav:hidden"
          aria-label="Browse menu"
        >
          <i className="fa-solid fa-bars" aria-hidden="true" />
        </button>

        <Logo />

        <nav
          aria-label="Main"
          className="hidden h-full shrink-0 items-center gap-6 text-[15px] font-extrabold text-[#d8d5ea] nav:flex"
        >
          <button disabled className={navItem} aria-pressed="true">
            Home
          </button>
          <button disabled className={navItem}>
            Browse Jams
          </button>
          <span className={navItem}>Categories</span>
        </nav>

        <div
          role="search"
          className="order-last flex h-10 w-full min-w-0 items-center border border-white/15 bg-night focus-within:border-accent nav:order-none nav:ml-auto nav:max-w-[410px]"
        >
          <input
            disabled
            name="query"
            type="search"
            aria-label="Search jams and tags"
            placeholder="Search jams and tags"
            className="min-w-0 flex-1 px-3 text-[15px] outline-none! placeholder:text-muted"
          />
          <button disabled aria-label="Search" className="h-full w-11 text-bright hover:text-gold">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          </button>
        </div>

        <button
          disabled
          className="ml-auto flex h-10 shrink-0 items-center gap-2 bg-gold px-3 text-sm font-black text-ink nav:ml-0 nav:px-5"
        >
          <i className="fa-solid fa-user-plus max-sm:hidden!" aria-hidden="true" />
          Sign Up
        </button>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-night text-[#d8d5ea]">
      <div
        className={[
          container,
          'grid grid-cols-[1fr_auto] items-center gap-[18px]',
          'py-[26px] text-sm leading-[normal] font-[750]',
          'md:flex md:gap-7 md:py-9 md:text-[15px] [&_button]:text-left',
        ].join(' ')}
      >
        <div className="mr-auto">
          <Logo footer />
        </div>

        <button disabled className="hover:text-white">
          Browse Jams
        </button>

        <span className="col-start-2 row-start-1 hover:text-white">
          Back to top <i className="fa-solid fa-arrow-up ml-1" aria-hidden="true" />
        </span>
      </div>
    </footer>
  )
}
