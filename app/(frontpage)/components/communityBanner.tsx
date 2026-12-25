import { HostButton } from './controls'

export function CommunityBanner() {
  return (
    <section className="relative isolate flex min-h-40 flex-col items-start justify-center gap-4 overflow-hidden border border-line bg-[#10051c] px-[3.5%] py-7 md:aspect-[6.5]">
      <img
        alt=""
        src="/assets/images/studio.webp"
        loading="lazy"
        className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[68%_45%] sm:w-[74%]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#10051c] via-[#10051c]/80 to-transparent sm:via-[#10051c]/0" />
      <h2 className="max-w-[55%] text-[clamp(21px,2vw,34px)] leading-tight font-black tracking-tight">
        Ready to make a game?
      </h2>
      <HostButton className="bg-accent px-5 py-2.5 text-sm font-extrabold text-ink hover:bg-bright" />
    </section>
  )
}
