import { cache } from 'react'

export type Jam = {
  id: string
  host_id: string
  hostName?: string
  hostUsername?: string
  slug: string
  name: string
  short_description: string
  jam_type: 'casual' | 'competitive'
  cover_image: string
  banner_image: string | null
  starts_at: string
  ends_at: string
  tags: { name: string }[]
  genres: { name: string }[]
}

export type JamDetails = Jam & {
  description: string
  rules: string | null
  prize_description: string | null
  voting_ends_at: string | null
  registration_deadline: string | null
  jam_links: { label: string; url: string }[]
}

const fields =
  'id,host_id,slug,name,short_description,jam_type,cover_image,banner_image,starts_at,ends_at,tags(name),genres(name)'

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

async function withHosts<T extends Jam>(jams: T[]): Promise<T[]> {
  const ids = [...new Set(jams.map((jam) => jam.host_id))]
  const hosts = new Map<string, { username: string; display_name: string }>()
  for (let i = 0; i < ids.length; i += 50) {
    const url = new URL('/rest/v1/profiles', process.env.NEXT_PUBLIC_SUPABASE_URL)
    url.search = new URLSearchParams({
      select: 'id,display_name,username',
      id: 'in.(' + ids.slice(i, i + 50).join(',') + ')',
    }).toString()
    const response = await fetch(url, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    }).catch(() => null)
    if (!response?.ok) break
    const profiles: { id: string; username: string; display_name: string }[] = await response.json()
    for (const profile of profiles) hosts.set(profile.id, profile)
  }
  return jams.map((jam) => ({
    ...jam,
    hostName: hosts.get(jam.host_id)?.display_name,
    hostUsername: hosts.get(jam.host_id)?.username,
  }))
}

export async function loadJamCovers(today: number) {
  const jams = await queryJams<Pick<Jam, 'cover_image'>>({
    select: 'cover_image',
    ends_at: 'gt.' + new Date(today).toISOString(),
    order: 'starts_at.asc,id.asc',
    limit: '15',
  })
  return jams.map((jam) => jam.cover_image)
}

export async function loadJams(today: number) {
  return queryJams<Jam>({
    select: fields,
    ends_at: 'gt.' + new Date(today).toISOString(),
    order: 'starts_at.asc,id.asc',
  }).then(withHosts)
}

// Detail pages remain available after submissions close.
export const loadJam = cache(async (slug: string) => {
  if (slug.length > 120 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null

  const [jam] = await queryJams<JamDetails>({
    select: [
      fields,
      'description,rules,prize_description',
      'voting_ends_at,registration_deadline,jam_links(label,url)',
    ].join(','),
    slug: 'eq.' + slug,
    limit: '1',
  })

  if (!jam) return null
  const [details] = await withHosts([jam])
  return details
})
