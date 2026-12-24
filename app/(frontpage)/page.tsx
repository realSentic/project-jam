import Frontpage from './frontPage'

export const dynamic = 'force-dynamic'

export default function Home() {
  return <Frontpage today={Date.now()} />
}
