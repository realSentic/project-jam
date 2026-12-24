import type { Metadata } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

import './globals.css'

const nunito = localFont({
  src: '../public/assets/fonts/nunito/Nunito.ttf',
  weight: '200 1000',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Project Jam — Find a Game Jam',
  description: 'Find upcoming and live game jams, join other creators, or plan a jam of your own.',
  icons: { icon: '/assets/icons/icon.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scheme-dark">
      <head>
        {['fontawesome', 'solid', 'regular'].map((name) => (
          <link
            key={name}
            rel="stylesheet"
            href={`/assets/icons/fontawesome/css/${name}.min.css`}
          />
        ))}
      </head>

      <body
        className={[
          nunito.className,
          'bg-canvas leading-[normal] font-semibold text-foreground',
          'selection:bg-bright selection:text-ink',
          'motion-reduce:[&_*]:transition-none',
          '[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-3',
          '[&_:focus-visible]:outline-bright',
          '[&_a]:transition-colors [&_button]:transition-colors',
          '[&_button:enabled]:cursor-pointer',
          '[&_i]:w-auto! [&_i]:shrink-0 [&_i]:align-middle',
        ].join(' ')}
      >
        {children}
      </body>
    </html>
  )
}
