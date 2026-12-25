import Link from 'next/link'
import { Header } from '../../../(frontpage)/components/navigation'

export default function ProfileNotFound() {
  return (
    <>
      <Header detail />
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="text-3xl font-black">Profile not found</h1>
        <p className="my-4 text-muted">Check the username or search for the creator by name.</p>
        <Link className="text-bright" href="/">
          Back to Discover
        </Link>
      </main>
    </>
  )
}
