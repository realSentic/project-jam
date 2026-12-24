// Sample dates are offsets from the day the homepage is rendered.
export const categories = ['Beginner Friendly', '48 Hour', 'Solo', 'Pixel Art', 'Cozy', 'Adventure']

export type Jam = ReturnType<typeof jam>

function jam(
  id: number | string,
  name: string,
  start: number,
  days: number,
  joined: number,
  tags: number[],
  prompt: string,
) {
  return {
    id,
    name,
    start,
    days,
    joined,
    categories: tags.map((i) => categories[i]),
    prompt,
    art: '/assets/images/jams/' + id + '.webp',
  }
}

export const upcoming = [
  jam(0, 'Tiny Worlds Jam', 2, 7, 328, [0, 3], 'Build a whole world on a single screen.'),
  jam(1, 'Neon Nights', 4, 2, 512, [1, 3], 'Make a city that changes after sunset.'),
  jam(2, 'Spooky Jam', 6, 5, 184, [2, 5], 'Give a friendly ghost a reason to haunt a house.'),
  jam(3, 'Cozy Game Jam', 8, 7, 746, [0, 4], 'Turn a quiet everyday ritual into a game.'),
  jam(4, 'Zero Gravity Jam', 10, 2, 263, [1, 2], 'Design a game where gravity is optional.'),
  jam(
    10,
    'Ocean Jam',
    12,
    4,
    167,
    [0, 5],
    'Explore a coral reef through the eyes of a tiny creature.',
  ),
  jam(11, 'Catnap Jam', 14, 7, 403, [4, 2], 'Make a rainy afternoon feel like home.'),
  jam(
    12,
    'Shadow Sprint',
    17,
    2,
    220,
    [1, 3],
    'Create a chase across the rooftops with just two controls.',
  ),
]

export const live = [
  jam(5, 'Turbo Jam', -1, 2, 426, [1, 3], 'Capture the thrill of speed in a one-minute race.'),
  jam(6, 'Magic & Mischief', -4, 7, 637, [5, 3], 'Make a spell with an unexpected side effect.'),
  jam(7, 'Frog Jam', -2, 5, 304, [0, 4], 'Give a tiny frog a big adventure.'),
  jam(
    8,
    'Boss Rush Jam',
    -6,
    7,
    912,
    [2, 5],
    'Build a game around a single unforgettable boss fight.',
  ),
  jam(9, 'Sail Away Jam', -3, 10, 185, [5, 0], 'Chart a voyage across an unfamiliar sea.'),
  jam(13, 'Bot Buddy Jam', -2, 6, 142, [3, 0], 'Build a game with a helpful robot companion.'),
  jam(14, 'Snow Day Jam', -2, 4, 308, [4, 2], 'Invent a winter sport for snowmen.'),
  jam(15, 'Last Train Jam', -1, 2, 263, [1, 5], 'Tell a story that ends at the last stop.'),
]

export const spotlight = [
  jam('moon', 'Moonlight Jam', 7, 7, 1248, [0, 5], 'Create a game that comes alive after dark.'),
  upcoming[1],
  live[6],
]

export const jams = [spotlight[0], ...upcoming, ...live]

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function dates(item: Jam, today: number) {
  const start = new Date(today + item.start * 86400000)
  const end = new Date(today + (item.start + item.days) * 86400000)

  return (
    dateFormat.format(start) +
    ' – ' +
    (start.getUTCMonth() === end.getUTCMonth() ? end.getUTCDate() : dateFormat.format(end))
  )
}
