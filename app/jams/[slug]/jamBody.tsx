import type { JamDetails } from '../../lib/jamQueries'

const schedule = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

function validLink(link: JamDetails['jam_links'][number]) {
  const url = URL.parse(link.url)
  return url?.protocol === 'https:' && !url.username && !url.password
}

export function JamBody({ jam }: { jam: JamDetails }) {
  const links = jam.jam_links.filter(validLink)
  const sections = [
    { heading: 'About the jam', content: jam.description },
    { heading: 'Rules', content: jam.rules },
    { heading: 'Prizes', content: jam.prize_description },
  ]

  return (
    <>
      <article className="mt-9 border border-line bg-surface px-5 py-6 wrap-anywhere md:mt-11 md:p-9">
        {sections.map(
          ({ heading, content }) =>
            content?.trim() && (
              <section key={heading} className="mb-6">
                <h2 className="mb-3 text-2xl font-black tracking-tight">{heading}</h2>
                <p className="text-base leading-relaxed whitespace-pre-wrap text-[#ddddeb] md:text-[17px]">
                  {content}
                </p>
              </section>
            ),
        )}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-5 text-sm font-bold text-bright">
          <i className="fa-solid fa-calendar-days mr-1 text-accent" aria-hidden="true" />
          <time dateTime={jam.starts_at}>{schedule.format(Date.parse(jam.starts_at))}</time>
          <span>–</span>
          <time dateTime={jam.ends_at}>{schedule.format(Date.parse(jam.ends_at))} UTC</time>
        </div>
      </article>

      {links.length > 0 && (
        <nav aria-label="Host links" className="mt-6 flex flex-wrap justify-center gap-3">
          {links.map(({ url, label }) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 max-w-full items-center gap-3 border border-accent/30 bg-raised px-6 py-3 font-extrabold wrap-anywhere text-bright hover:border-accent hover:text-white"
            >
              {label}
              <i className="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true" />
            </a>
          ))}
        </nav>
      )}
    </>
  )
}
