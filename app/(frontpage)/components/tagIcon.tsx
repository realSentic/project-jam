const sprites: Record<string, [string, string, string]> = {
  'Beginner Friendly': [
    '#95de47',
    '#54952e',
    'M1 4h6v1h2v3h2V5h1V3h2V2h5v5h-2v2h-5v2h-1v7H9v-7H7v-1H3V9H1z',
  ],
  '48 Hour': [
    '#ffca36',
    '#dd801f',
    'M7 1h6v2h-2v2h3v1h1V4h2v2h-1v2h2v7h-2v2h-2v2H6v-2H4v-2H2V8h2V6h2V5h3V3H7z M7 8H5v7h2v1h6v-1h2V8h-2V7H7z M9 8h2v3h2v2H9z',
  ],
  'Pixel Art': [
    '#57e0ff',
    '#4289ed',
    'M4 2h2v2H4zm10 0h2v2h-2zM6 4h2v2h4V4h2v2h2v2h2v2h2v6h-2v-4h-2v4h-2v-2H6v2H4v-4H2v4H0v-6h2V8h2V6h2zM5 9v2h2V9zm8 0v2h2V9zM6 16h3v2H6zm5 0h3v2h-3z',
  ],
  Cozy: [
    '#ff657a',
    '#c9355c',
    'M2 7h13v1h4v6h-2v1h-3v2h-2v1H5v-1H3v-2H2z M15 10v3h2v-3z M5 10h2v1h2v-1h2v3h-1v1H9v1H7v-1H6v-1H5z M6 1h2v2H7v2H5V3h1zm5 0h2v2h-1v2h-2V3h1z',
  ],
  Solo: [
    '#c287ff',
    '#8047db',
    'M7 1h6v1h2v2h2v4h1v5h-3v1h-2v2h2v2h-5v-3H9v3H4v-2h2v-2H3v-2H2V6h2V4h1V2h2z M7 7v5h8V7z M9 8h1v2H9zm4 0h1v2h-1z',
  ],
}
export function TagIcon({ name }: { name: string }) {
  const sprite = sprites[name]
  if (!sprite) return <i aria-hidden className="fa-solid fa-hashtag text-xl text-bright" />
  const [light, dark, path] = sprite
  return (
    <svg
      className="w-[22%] max-w-11 shrink-0"
      aria-hidden
      viewBox="0 0 20 21"
      shapeRendering="crispEdges"
      fillRule="evenodd"
    >
      <path fill={dark} d={path} transform="translate(0 1)" />
      <path fill={light} d={path} />
    </svg>
  )
}
