import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

// This client owns the browser session. Database access is enforced by RLS.
export function getSupabase() {
  if (typeof window === 'undefined') throw new Error('Browser Supabase client used on the server')
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) throw new Error('Missing Supabase configuration')
  return (client ??= createClient(url, key))
}
