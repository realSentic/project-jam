import { Button } from './controls'

export function CommunityBanner() {
  return (
    <section
      className={[
        'relative isolate my-9 overflow-hidden border border-[#b7afff33]',
        'bg-surface px-4 py-10 text-center',
        'md:my-[54px] md:bg-[#10102e] md:p-[clamp(38px,4vw,60px)] md:text-left',
      ].join(' ')}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 left-[37%] -z-10 -scale-x-100 max-md:hidden"
      >
        <img
          alt=""
          loading="lazy"
          src="/assets/images/jams/4.webp"
          className="size-full object-cover object-[left_35%] [image-rendering:pixelated]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_36%,#10102e_94%)]" />
      </div>

      <h2 className="text-[clamp(30px,3vw,46px)] leading-[1.2] font-[950] tracking-[-.03em]">
        Ready to make a game?
      </h2>
      <p className="mt-3 mb-[25px] max-w-[280px] text-[15px] leading-[1.55] text-balance text-[#d6d5eb] max-md:mx-auto md:max-w-[min(48%,435px)] md:text-[17px]">
        Pick a challenge, team up with other creators, or host a jam of your own.
      </p>

      <div className="flex flex-wrap gap-[9px] max-md:justify-center md:gap-3.5">
        <Button>
          Join a Jam <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </Button>
        <Button variant="secondary" disabled title="Hosting coming soon">
          <i className="fa-solid fa-plus" aria-hidden="true" /> Host a Jam
        </Button>
      </div>
    </section>
  )
}
