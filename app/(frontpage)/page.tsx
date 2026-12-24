import FrontPage from './frontPage'
import { loadJams } from '../lib/jamQueries'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const today = Date.now()
  const items = await loadJams(today).catch((error) => {
    console.error(
      'Unable to load the jam feed',
      error instanceof Error ? error.message : 'Unknown error',
    )
    return null
  })

  return <FrontPage items={items} today={today} />
}
