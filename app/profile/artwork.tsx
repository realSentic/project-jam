'use client'

import { useState } from 'react'

export function Artwork({ url }: { url: string | null }) {
  const [broken, setBroken] = useState<string>()
  const custom = url && url !== broken && /^https:\/\//i.test(url)
  return (
    <img
      src={custom ? url : '/assets/icons/icon.svg'}
      onError={() => {
        if (custom) setBroken(url)
      }}
      referrerPolicy="no-referrer"
      alt=""
      className={
        custom
          ? 'size-full object-cover'
          : 'size-full bg-[#30203f] object-contain p-[17%] [image-rendering:pixelated]'
      }
    />
  )
}
