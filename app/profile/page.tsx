'use client'

import { useEffect, useState } from 'react'
import { getSupabase } from '../lib/supabase'

export default function MyProfile() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    async function openProfile() {
      const db = getSupabase()
      const {
        data: { user },
      } = await db.auth.getUser()
      if (!user) return window.location.replace('/sign-in')
      const { data, error } = await db
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single()
      if (error) throw error
      window.location.replace('/profile/u/' + data.username)
    }
    openProfile().catch(() => setFailed(true))
  }, [])
  return (
    <p role="status" className="p-8 text-muted">
      {failed ? 'Could not load your profile. Please refresh.' : 'Opening profile…'}
    </p>
  )
}
