import { Categories } from './components/categories'
import { CommunityBanner } from './components/communityBanner'
import { container } from './components/controls'
import { FeaturedJam } from './components/featuredJam'
import { JamRow } from './components/jamRow'
import { Header, Footer } from './components/navigation'
import { Sidebar } from './components/sidebar'
import { popularTags, isLive, type Jam } from './jamData'

export default function FrontPage({ today, items }: { today: number; items: Jam[] | null }) {
  const feed = items ?? []
  const tags = popularTags(feed)
  const live = feed
    .filter((item) => isLive(item, today))
    .sort((a, b) => Date.parse(a.ends_at) - Date.parse(b.ends_at))
  const upcoming = feed.filter((item) => Date.parse(item.starts_at) > today)
  const spotlight = [...feed]
    .sort((a, b) => Number(!!b.banner_image) - Number(!!a.banner_image))
    .slice(0, 3)

  return (
    <>
      <Header />

      <div className="nav:grid nav:grid-cols-[220px_minmax(0,1fr)] wide:grid-cols-[240px_minmax(0,1fr)]">
        <Sidebar tags={tags} />

        <main className="min-w-0 px-2 pt-3 md:pt-6 nav:pt-9">
          {spotlight.length > 0 && <FeaturedJam today={today} spotlight={spotlight} />}

          <div id="jams" className={`${container} scroll-mt-32 nav:scroll-mt-24`}>
            {!items ? (
              <p role="alert" className="py-10 text-center">
                Jams are temporarily unavailable. Please refresh in a moment.
              </p>
            ) : !feed.length ? (
              <p className="py-10 text-center">No live or upcoming jams yet.</p>
            ) : null}

            <JamRow today={today} title="Upcoming Jams" icon="calendar-days" items={upcoming} />

            <JamRow today={today} title="Happening Now" icon="fire-flame-curved" items={live} />

            {tags.length > 0 && <Categories tags={tags} />}

            <CommunityBanner />
          </div>
        </main>
      </div>

      <Footer />
    </>
  )
}
