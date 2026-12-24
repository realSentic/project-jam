import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Footer, Header } from '../../(frontpage)/components/navigation'
import { loadJam } from '../../lib/jamQueries'
import { Countdown } from './countdown'
import { JamBody } from './jamBody'

type Props = { params: Promise<{ slug: string }> }

// Temporary display identity until the public profiles table exists.
const demoHostId = '81c22281-3bfc-4509-9a20-f28aaf98a6f4'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const jam = await loadJam((await params).slug)
  if (!jam) return { title: 'Jam not found | Project Jam' }

  return { title: `${jam.name} | Project Jam`, description: jam.short_description }
}

export default async function JamPage({ params }: Props) {
  const jam = await loadJam((await params).slug)
  if (!jam) notFound()

  const demo = jam.host_id === demoHostId

  return (
    <div className="flex min-h-dvh flex-col">
      <Header detail />

      <main className="flex-1">
        <div
          aria-hidden="true"
          className="relative h-[174px] overflow-hidden bg-night sm:h-[215px] md:h-[clamp(230px,18vw,310px)]"
        >
          <img
            src={jam.banner_image || jam.cover_image}
            alt=""
            fetchPriority="high"
            className={`size-full object-cover object-center ${jam.banner_image ? '' : 'scale-105 blur-[5px]'}`}
          />
          <div className="absolute inset-0 bg-linear-to-b from-night/20 via-night/30 to-canvas/90" />
        </div>

        <div className="relative mx-auto -mt-[115px] w-[92%] max-w-[920px] pb-14 sm:-mt-[140px] md:-mt-[156px]">
          <div className="text-center">
            <img
              className={[
                'mx-auto size-[164px] border-[6px] border-canvas bg-surface object-cover',
                'shadow-xl ring-1 ring-white/15 sm:size-[200px] md:size-[228px]',
                jam.cover_image === '/assets/images/jams/moon.webp' ? 'object-[81%_center]' : '',
              ].join(' ')}
              src={jam.cover_image}
              alt={`${jam.name} cover`}
              fetchPriority="high"
            />
            <h1 className="mt-4 text-[clamp(32px,4vw,50px)] leading-[1.1] font-[1000] tracking-[-.04em] text-balance wrap-anywhere">
              {jam.name}
            </h1>

            {jam.hostName && (
              <p className="mt-2 text-[15px] wrap-anywhere text-muted">
                Hosted by <strong className="font-extrabold text-bright">{jam.hostName}</strong>
              </p>
            )}
            {demo && (
              <>
                <dl className="mt-4 flex items-center justify-center divide-x divide-white/15">
                  {['Joined', 'Entries'].map((label) => (
                    <div key={label} className="flex flex-row-reverse items-center gap-2 px-5">
                      <dt className="text-xs font-black tracking-widest text-muted uppercase">
                        {label}
                      </dt>
                      <dd className="text-2xl leading-none font-black text-gold">0</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>

          <Countdown
            initialNow={Date.now()}
            start={Date.parse(jam.starts_at)}
            end={Date.parse(jam.ends_at)}
            registrationDeadline={
              jam.registration_deadline ? Date.parse(jam.registration_deadline) : null
            }
            votingEnd={jam.voting_ends_at ? Date.parse(jam.voting_ends_at) : null}
          />

          <JamBody jam={jam} />
        </div>
      </main>

      <Footer />
    </div>
  )
}
