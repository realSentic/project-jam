import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { Header, Footer } from '../../../(frontpage)/components/navigation'
import { findProfile, publishedGames } from '../../../lib/profileQueries'
import { Artwork } from '../../artwork'
import ProfileCanvas from '../../theme/profileCanvas'
import { readTheme } from '../../theme/theme'
import styles from '../../theme/profile.module.css'

type Props = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await findProfile((await params).username)
  if (!profile) return { title: 'Profile not found | Project Jam' }
  return {
    title: profile.display_name + ' (@' + profile.username + ') | Project Jam',
    description: 'Explore games by ' + profile.display_name + ' on Project Jam.',
  }
}

function https(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

export default async function PublicProfile({ params }: Props) {
  const profile = await findProfile((await params).username)
  if (!profile) notFound()
  const initial = readTheme(profile.theme)
  const site = profile.website && https(profile.website)
  const links = Object.entries(profile.social_links).map(([name, url]) => ({
    name,
    url: https(url),
  }))
  if (site) links.unshift({ name: site.hostname.replace(/^www\./, ''), url: site })
  return (
    <div className="flex min-h-dvh flex-col">
      <Header detail />
      <ProfileCanvas key={profile.id} ownerId={profile.id} initial={initial}>
        <main className="flex-1">
          <section className={styles.identity}>
            <div className={styles.avatar}>
              <Artwork url={profile.avatar_url} />
            </div>
            <div className="max-w-full min-w-0">
              <h1 className="text-[clamp(30px,4vw,48px)] leading-tight font-black tracking-tight wrap-anywhere">
                {profile.display_name}
              </h1>
              <p className="mt-1 font-bold wrap-anywhere text-[var(--pop)]">@{profile.username}</p>
              <div className={styles.details + ' mt-4'}>
                <span className="inline-flex items-center gap-2">
                  <i aria-hidden className="fa-regular fa-calendar" />
                  Joined{' '}
                  {new Date(profile.created_at).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })}
                </span>
                {links.map(
                  ({ name, url }, index) =>
                    url && (
                      <a
                        key={index}
                        className="inline-flex min-w-0 items-center gap-2 wrap-anywhere text-[var(--pop)]"
                        target="_blank"
                        rel="noopener noreferrer nofollow ugc"
                        href={url.href}
                      >
                        <i aria-hidden className="fa-solid fa-link" />
                        {name}
                      </a>
                    ),
                )}
              </div>
            </div>
          </section>
          <section className="pb-6">
            <h2 className="mb-5 flex items-center gap-3 text-xl font-black tracking-tight after:h-px after:flex-1 after:bg-[var(--line)]">
              <i className="fa-solid fa-gamepad text-[var(--pop)]" aria-hidden />
              Jam games
            </h2>
            <Suspense fallback={<p role="status">Loading games…</p>}>
              <Games authorId={profile.id} />
            </Suspense>
          </section>
        </main>
        <Footer />
      </ProfileCanvas>
    </div>
  )
}

async function Games({ authorId }: { authorId: string }) {
  const games = await publishedGames(authorId).catch(() => null)
  if (!games) return <p role="alert">Games are temporarily unavailable.</p>
  if (!games.length)
    return (
      <div className="flex min-h-44 flex-col items-center justify-center gap-4 border border-[var(--line)] bg-[var(--tint)] text-sm">
        <svg
          viewBox="0 0 36 18"
          className="w-[90px] text-[var(--pop)]"
          fill="currentColor"
          aria-hidden
          shapeRendering="crispEdges"
        >
          <path
            transform="translate(8 1)"
            fillRule="evenodd"
            d="M4 0h2v2H4zm10 0h2v2h-2zM6 2h2v2h4V2h2v2h2v2h2v2h2v6h-2v-4h-2v4h-2v-2H6v2H4v-4H2v4H0V8h2V6h2V4h2zM5 7v2h2V7zm8 0v2h2V7zM6 14h3v2H6zm5 0h3v2h-3z"
          />
          <path
            fill="var(--ink)"
            d="M2 5h1v2h2v1H3v2H2V8H0V7h2zm30 5h1v2h2v1h-2v2h-1v-2h-2v-1h2zM7 15h1v1H7zM29 3h1v1h-1z"
          />
        </svg>
        No games published yet.
      </div>
    )
  return (
    <div className={styles.games}>
      {games.map((game) => {
        const url = https(game.game_url)
        if (!url) return null
        return (
          <article className="relative min-w-0" key={game.id}>
            <div className={styles.cover}>
              <Artwork url={game.cover_url} />
            </div>
            <h3 className={styles.gameName + ' mt-3 font-extrabold wrap-anywhere'}>
              <a
                href={url.href}
                rel="noopener noreferrer nofollow ugc"
                target="_blank"
                className="after:absolute after:inset-0"
              >
                {game.title}{' '}
                <i aria-hidden className="fa-solid fa-arrow-up-right-from-square ml-1 text-xs" />
              </a>
            </h3>
            <Link
              href={'/jams/' + game.jams.slug}
              className={styles.jamLink + ' relative w-fit text-sm wrap-anywhere text-[var(--pop)]'}
            >
              {game.jams.name}
            </Link>
          </article>
        )
      })}
    </div>
  )
}
