import { cache } from 'react'

export type Person = {
  username: string
  display_name: string
  avatar_url: string | null
}

type Profile = Person & {
  id: string
  theme: unknown
  website: string | null
  social_links: Record<string, string>
  created_at: string
}

type Game = {
  id: string
  title: string
  cover_url: string | null
  game_url: string
  jams: { name: string; slug: string }
}

async function read<T>(
  table: 'profiles' | 'jam_games',
  filters: Record<string, string>,
): Promise<T[]> {
  const url = new URL('/rest/v1/' + table, process.env.NEXT_PUBLIC_SUPABASE_URL)
  url.search = new URLSearchParams(filters).toString()
  const response = await fetch(url, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    throw new Error('Public profile lookup failed (' + response.status + ')')
  }
  return response.json()
}

function literal(value: string) {
  return value.replace(/[\\%_]/g, '\\$&')
}

export const findProfile = cache(async (username: string) => {
  if (!/^[a-z0-9_]{3,24}$/i.test(username)) return null
  const [person] = await read<Profile>('profiles', {
    select: 'id,username,display_name,avatar_url,website,social_links,created_at,theme',
    username: 'ilike.' + literal(username),
    limit: '1',
  })
  return person ?? null
})

export async function searchProfiles(query: string) {
  const term = query.trim().replace(/^@/, '').trim()
  if (!term || term.length > 60 || term.includes('*')) return []
  const results = await Promise.all(
    ['username', 'display_name'].map((column) =>
      read<Person>('profiles', {
        select: 'username,display_name,avatar_url',
        [column]: 'ilike.*' + literal(term) + '*',
        order: 'username.asc',
        limit: '24',
      }),
    ),
  )
  const people = [...new Map(results.flat().map((person) => [person.username, person])).values()]
  return people.sort(
    (a, b) =>
      Number(b.username.toLowerCase() === term.toLowerCase()) -
      Number(a.username.toLowerCase() === term.toLowerCase()),
  )
}

export function publishedGames(authorId: string) {
  return read<Game>('jam_games', {
    select: 'id,title,cover_url,game_url,jams!inner(name,slug)',
    author_id: 'eq.' + authorId,
    published_at: 'lte.now',
    'jams.status': 'eq.published',
    'jams.visibility': 'eq.public',
    'jams.is_adult_only': 'eq.false',
    order: 'published_at.desc,id.asc',
  })
}
