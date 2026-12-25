import type { Jam } from '../lib/jamQueries'

export type { Jam } from '../lib/jamQueries'

export type TagCount = { name: string; count: number }

export function popularTags(items: Jam[]): TagCount[] {
  const counts = new Map<string, number>()
  for (const item of items) {
    for (const { name } of item.tags) {
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }

  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  )
}

export function isLive(item: Jam, today: number) {
  return Date.parse(item.starts_at) <= today && today < Date.parse(item.ends_at)
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function dates(item: Jam) {
  const start = new Date(item.starts_at)
  const end = new Date(item.ends_at)

  if (start.toISOString().slice(0, 10) === end.toISOString().slice(0, 10))
    return dateFormat.format(start)

  return (
    dateFormat.format(start) +
    ' – ' +
    (start.getUTCMonth() === end.getUTCMonth() ? end.getUTCDate() : dateFormat.format(end))
  )
}

export function endsIn(item: Jam, today: number) {
  const minutes = Math.ceil((Date.parse(item.ends_at) - today) / 60000)
  const [amount, unit] =
    minutes >= 1440
      ? [Math.ceil(minutes / 1440), 'day']
      : minutes >= 60
        ? [Math.ceil(minutes / 60), 'hour']
        : [minutes, 'minute']
  return `Ends in ${amount}${unit[0]}`
}

// Tag frequency is the available popularity signal for published jams.
export function trendingJams(items: Jam[], tags: TagCount[]) {
  const counts = new Map(tags.map((tag) => [tag.name, tag.count]))
  const score = (jam: Jam) =>
    jam.tags.reduce((total, tag) => total + (counts.get(tag.name) ?? 0), 0) /
    Math.max(1, jam.tags.length)
  return items.filter((item) => item.tags.length).sort((a, b) => score(b) - score(a))
}
