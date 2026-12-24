import { Categories } from './components/categories'
import { CommunityBanner } from './components/communityBanner'
import { container } from './components/controls'
import { FeaturedJam } from './components/featuredJam'
import { JamRow } from './components/jamRow'
import { Header, Footer } from './components/navigation'
import { Sidebar } from './components/sidebar'
import { live, upcoming } from './jams'

export default function FrontPage({ today }: { today: number }) {
  return (
    <>
      <Header />

      <div className="nav:grid nav:grid-cols-[220px_minmax(0,1fr)] wide:grid-cols-[240px_minmax(0,1fr)]">
        <Sidebar />

        <main className="min-w-0 px-2 pt-3 md:pt-6 nav:pt-9">
          <FeaturedJam today={today} />

          <div className={container}>
            <JamRow today={today} title="Upcoming Jams" icon="calendar-days" items={upcoming} />

            <JamRow today={today} title="Happening Now" icon="fire-flame-curved" items={live} />

            <Categories />

            <CommunityBanner />
          </div>
        </main>
      </div>

      <Footer />
    </>
  )
}
