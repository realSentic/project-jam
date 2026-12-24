import { cache } from 'react'

export type Jam = {
  id: string
  slug: string
  name: string
  short_description: string
  cover_image: string
  banner_image: string | null
  starts_at: string
  ends_at: string
  tags: { name: string }[]
  genres: { name: string }[]
}

export type JamDetails = Jam & {
  host_id: string
  description: string
  rules: string | null
  prize_description: string | null
  voting_ends_at: string | null
  registration_deadline: string | null
  jam_links: { label: string; url: string }[]
}

const fields =
  'id,slug,name,short_description,cover_image,banner_image,starts_at,ends_at,tags(name),genres(name)'

async function queryJams<T>(params: Record<string, string>): Promise<T[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !apikey) throw new Error('Missing Supabase environment variables')

  const endpoint = new URL('/rest/v1/jams', url)
  endpoint.search = new URLSearchParams({
    ...params,
    status: 'eq.published',
    visibility: 'eq.public',
    is_adult_only: 'eq.false',
  }).toString()

  const response = await fetch(endpoint, {
    headers: { apikey },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Jam request failed (HTTP ${response.status})`)

  return response.json()
}

export function loadJams(today: number) {
  return queryJams<Jam>({
    select: fields,
    ends_at: 'gt.' + new Date(today).toISOString(),
    order: 'starts_at.asc,id.asc',
  })
}

// Detail pages remain available after submissions close.
export const loadJam = cache(async (slug: string) => {
  if (slug.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null

  const [jam] = await queryJams<JamDetails>({
    select: [
      fields,
      'host_id,description,rules,prize_description',
      'voting_ends_at,registration_deadline,jam_links(label,url)',
    ].join(','),
    slug: 'eq.' + slug,
    limit: '1',
  })

  if (!jam) return null

  const url = new URL('/rest/v1/profiles', process.env.NEXT_PUBLIC_SUPABASE_URL)
  url.search = new URLSearchParams({ select: 'display_name', id: 'eq.' + jam.host_id }).toString()
  const response = await fetch(url, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  }).catch(() => null)
  const profiles: { display_name: string }[] = response?.ok ? await response.json() : []
  return { ...jam, hostName: profiles[0]?.display_name }
})
