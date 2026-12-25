import FrontPage from './frontPage'
import { loadJams } from '../lib/jamQueries'
import { searchProfiles } from '../lib/profileQueries'

export const dynamic = 'force-dynamic'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const today = Date.now()
  const { q } = await searchParams
  const query = (Array.isArray(q) ? q[0] : q)?.trim()
  const people = query ? searchProfiles(query).catch(() => null) : []
  const items = await loadJams(today).catch((error) => {
    console.error(
      'Unable to load the jam feed',
      error instanceof Error ? error.message : 'Unknown error',
    )
    return null
  })

  return <FrontPage items={items} today={today} people={await people} />
}
