export const backdrops = {
  solid: 'Solid color',
  gradient: 'Linear gradient',
  radial: 'Radial gradient',
  dots: 'Dots',
  grid: 'Graph paper',
  checks: 'Checkerboard',
  stripes: 'Diagonal stripes',
}
export const typefaces = {
  kumbh: 'Kumbh Sans',
  nunito: 'Nunito',
  outfit: 'Outfit',
  space: 'Space Grotesk',
  pixel: 'Pixelify Sans',
  jetbrains: 'JetBrains Mono',
  playfair: 'Playfair Display',
  mono: 'Monospace',
  serif: 'Serif',
}

export type Theme = {
  background: string
  end: string
  text: string
  accent: string
  pattern: keyof typeof backdrops
  font: keyof typeof typefaces
  align: 'left' | 'center'
  layout: 'grid' | 'list'
}

export const original: Theme = {
  background: '#151223',
  end: '#392045',
  text: '#fff7ed',
  accent: '#ff7187',
  pattern: 'dots',
  font: 'kumbh',
  align: 'center',
  layout: 'grid',
}

export const presets: Record<string, Theme> = {
  'Jam jar': original,
  Moonbeam: {
    ...original,
    background: '#100e27',
    accent: '#c3adff',
    text: '#f6f2ff',
    pattern: 'radial',
    end: '#463373',
  },
  Matcha: {
    ...original,
    background: '#102824',
    accent: '#a4ed98',
    text: '#eeffe6',
    pattern: 'grid',
    font: 'mono',
    align: 'left',
  },
  'Peach pop': {
    ...original,
    background: '#ffe8cf',
    accent: '#a02c4a',
    text: '#3f1826',
    pattern: 'checks',
  },
  'Night drive': {
    ...original,
    background: '#180f2c',
    accent: '#ffab62',
    text: '#fff1ef',
    pattern: 'gradient',
    end: '#682643',
    align: 'left',
  },
  'Ice field': {
    ...original,
    background: '#101d36',
    accent: '#7dfbdf',
    text: '#f2faff',
    pattern: 'stripes',
    end: '#125050',
    font: 'serif',
  },
}

function isTheme(value: unknown): value is Theme {
  if (!value || typeof value !== 'object') return false
  const t = value as Record<string, unknown>
  return (
    Object.keys(t).length === Object.keys(original).length &&
    [t.background, t.end, t.text, t.accent].every(
      (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c),
    ) &&
    typeof t.pattern === 'string' &&
    Object.hasOwn(backdrops, t.pattern) &&
    typeof t.font === 'string' &&
    Object.hasOwn(typefaces, t.font) &&
    (t.align === 'left' || t.align === 'center') &&
    (t.layout === 'grid' || t.layout === 'list')
  )
}

function luminance(hex: string) {
  const channels = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function contrastIssue(t: Theme) {
  const base = luminance(t.background)
  const shade = luminance(t.text)
  return (Math.max(base, shade) + 0.05) / (Math.min(base, shade) + 0.05) < 4.5
    ? 'Choose a text color with more contrast against the background.'
    : ''
}

export function readTheme(value: unknown): Theme {
  if (!value || typeof value !== 'object') return original
  const legacy = { stars: 'dots', moon: 'radial', city: 'gradient', snow: 'stripes' }
  const theme = { end: original.end, ...value }
  if ('pattern' in theme && typeof theme.pattern === 'string' && Object.hasOwn(legacy, theme.pattern)) {
    theme.pattern = legacy[theme.pattern as keyof typeof legacy]
  }
  return isTheme(theme) && !contrastIssue(theme) ? theme : original
}
