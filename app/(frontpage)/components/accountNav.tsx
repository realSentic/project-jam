'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { getSupabase } from '../../lib/supabase'

export function AccountNav() {
  const [id, setId] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') window.location.replace('/reset-password')
      setId(session?.user.id ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function signOut() {
    const { error } = await getSupabase().auth.signOut({ scope: 'local' })
    setFailed(!!error)
    if (!error) window.location.replace('/')
  }

  return (
    <div className="ml-auto flex shrink-0 items-center gap-3 text-sm font-black nav:ml-0">
      {id ? (
        <>
          <Link className="text-bright hover:text-white" href="/profile">
            Profile
          </Link>
          <button onClick={signOut} className="h-10 text-gold">
            {failed ? 'Retry' : 'Sign out'}
          </button>
        </>
      ) : (
        <>
          <Link href="/sign-in" className="hidden text-bright hover:text-white xs:block">
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="flex h-10 items-center gap-2 bg-gold px-3 text-ink hover:bg-gold-hover nav:px-5"
          >
            <i className="fa-solid fa-user-plus max-sm:hidden!" aria-hidden="true" /> Sign Up
          </Link>
        </>
      )}
    </div>
  )
}
