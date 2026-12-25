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
    <div className="flex shrink-0 items-center gap-2 text-[13px] font-extrabold sm:gap-5">
      {id ? (
        <>
          <Link
            className="grid h-10 place-items-center text-bright hover:text-white max-sm:w-8 max-sm:text-base"
            href="/profile"
            title="Profile"
          >
            <i aria-hidden className="fa-solid fa-user sm:hidden!" />
            <span className="max-sm:sr-only">Profile</span>
          </Link>
          <button
            onClick={signOut}
            className="h-10 text-gold max-sm:w-8 max-sm:text-base"
            title={failed ? 'Retry' : 'Sign out'}
          >
            <i aria-hidden className="fa-solid fa-right-from-bracket sm:hidden!" />
            <span className="max-sm:sr-only">{failed ? 'Retry' : 'Sign out'}</span>
          </button>
        </>
      ) : (
        <>
          <Link href="/sign-in" className="hover:text-bright max-xs:sr-only">
            Log in
          </Link>
          <Link
            href="/sign-up"
            className="flex h-8 items-center bg-accent px-3 text-ink hover:bg-bright sm:px-4"
          >
            Sign up
          </Link>
        </>
      )}
    </div>
  )
}
