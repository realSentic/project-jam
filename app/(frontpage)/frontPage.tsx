'use client'

import { useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Categories } from './components/categories'
import { CommunityBanner } from './components/communityBanner'
import { FeaturedJam } from './components/featuredJam'
import { JamRow } from './components/jamRow'
import { Header, Footer } from './components/navigation'
import { Sidebar } from './components/sidebar'
import { popularTags, isLive, trendingJams, type Jam } from './jamData'
import type { Person } from '../lib/profileQueries'
import { People } from '../profile/people'

const savedKey = 'project-jam:saved'
const ranking = 'Ranked by how often each jam’s tags appear in the current feed.'

export default function FrontPage({
  today,
  items,
  people,
}: {
  today: number
  items: Jam[] | null
  people: Person[] | null
}) {
  const params = useSearchParams()
  const query = params.get('q')?.trim() || ''
  const tag = params.get('tag') || ''
  const view = query ? 'search' : tag ? 'tag' : params.get('view') || ''
  const [saved, setSaved] = useState<string[]>([])
  const [storageError, setStorageError] = useState(false)
  const [now, setNow] = useState(today)
  const [tab, setTab] = useState<'live' | 'upcoming' | null>(null)
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(savedKey) || '[]')
      if (Array.isArray(stored)) setSaved(stored.filter((id) => typeof id === 'string'))
    } catch {
      setStorageError(true)
    }
  }, [])
  useEffect(() => {
    setNow(today)
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [today])

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {
      setStorageError(true)
    }
  }
  const actions = { today: now, saved, toggle }
  const feed = (items ?? []).filter((jam) => Date.parse(jam.ends_at) > now)
  const tags = popularTags(feed)
  const live = feed
    .filter((item) => isLive(item, now))
    .sort((a, b) => Date.parse(a.ends_at) - Date.parse(b.ends_at))
  const upcoming = feed.filter((item) => Date.parse(item.starts_at) > now)
  const spotlight = [...feed]
    .sort((a, b) => Number(!!b.banner_image) - Number(!!a.banner_image))
    .slice(0, 3)
  const trending = trendingJams(feed, tags)
  const rows: Record<string, { title: string; icon: string; items: Jam[]; note?: string }> = {
    all: { title: 'All jams', icon: 'layer-group', items: feed },
    live: { title: 'Live jams', icon: 'tower-broadcast', items: live },
    upcoming: { title: 'Upcoming', icon: 'calendar-days', items: upcoming },
    trending: { title: 'Trending', icon: 'fire-flame-curved', items: trending, note: ranking },
    saved: {
      title: 'Saved',
      icon: 'bookmark',
      items: feed.filter((jam) => saved.includes(jam.id)),
      note: 'Live and upcoming jams saved in this browser.',
    },
    tag: {
      title: tag,
      icon: 'hashtag',
      items: feed.filter((jam) => jam.tags.some((t) => t.name === tag)),
    },
    search: {
      title: 'Results for “' + query + '”',
      icon: 'magnifying-glass',
      items: feed.filter((jam) =>
        [
          jam.name,
          jam.hostName,
          jam.jam_type,
          ...jam.tags.map((t) => t.name),
          ...jam.genres.map((g) => g.name),
        ].some((value) => value?.toLowerCase().includes(query.toLowerCase())),
      ),
    },
  }
  const active = tab ?? (live.length ? 'live' : 'upcoming')
  const other = active === 'live' ? 'upcoming' : 'live'
  const remaining = trending.filter((item) => !rows[active].items.slice(0, 5).includes(item))
  const sidebar = <Sidebar tags={tags} view={view} tag={tag} />
  const selected = Object.hasOwn(rows, view) ? rows[view] : null
  return (
    <>
      <Header sidebar={sidebar} query={query} categories={view === 'categories'} />
      <div className="nav:grid nav:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]">
        <aside className="hidden border-r border-line bg-[#171320] nav:block">
          <div className="sticky top-navbar max-h-[calc(100dvh-var(--spacing-navbar))] overflow-y-auto">
            {sidebar}
          </div>
        </aside>
        <div className="mx-auto flex min-h-[calc(100dvh-var(--spacing-navbar))] w-[93%] max-w-[1440px] flex-col pt-4 xl:w-[91%]">
          <main className="flex flex-1 flex-col gap-7 sm:gap-8">
            {storageError && (
              <p role="alert">Browser storage is unavailable. Bookmarks may not persist.</p>
            )}
            {query && <People people={people} />}
            {!items ? (
              <p role="alert">Jams are temporarily unavailable. Please refresh in a moment.</p>
            ) : query && people?.length && !rows.search.items.length ? null : !feed.length &&
              !query ? (
              <p>No live or upcoming jams yet.</p>
            ) : selected ? (
              <JamRow {...selected} {...actions} />
            ) : view === 'categories' ? (
              <Categories tags={tags} all />
            ) : (
              <>
                <FeaturedJam spotlight={spotlight} />
                <div id="jams">
                  <JamRow {...rows[active]} {...actions} view={active}>
                    <button
                      onClick={() => setTab(other)}
                      className="border-l border-white/30 pl-3 text-xs font-bold text-muted hover:text-white sm:pl-5 sm:text-sm"
                    >
                      {rows[other].title}
                    </button>
                  </JamRow>
                </div>
                {!!remaining.length && (
                  <JamRow
                    {...actions}
                    title="Trending"
                    icon="fire-flame-curved"
                    items={remaining}
                    view="trending"
                  >
                    <span title={ranking} aria-label={ranking} className="text-xs text-muted">
                      <i className="fa-solid fa-circle-info" />
                    </span>
                  </JamRow>
                )}
                {!!tags.length && <Categories tags={tags} />}
                <CommunityBanner />
              </>
            )}
          </main>
          <Footer />
        </div>
      </div>
    </>
  )
}
