'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { getSupabase } from '../../lib/supabase'
import { ProfileActions } from '../editProfileLink'
import styles from './profile.module.css'
import type { Theme } from './theme'

const ThemeEditor = dynamic(() => import('./themeEditor'), {
  loading: () => (
    <p className="p-4" role="status">
      Opening editor…
    </p>
  ),
})

type Props = {
  ownerId: string
  initial: Theme
  children: ReactNode
}

export default function ProfileCanvas({ ownerId, initial, children }: Props) {
  const [viewer, setViewer] = useState<string>()
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState<Theme | null>(null)
  const [notice, setNotice] = useState('')
  const owner = ownerId === viewer
  const editing = owner && draft !== null
  const theme = editing ? draft : saved
  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((_, session) => {
      setViewer(session?.user.id)
      if (session?.user.id !== ownerId) setDraft(null)
    })
    return () => data.subscription.unsubscribe()
  }, [ownerId])

  async function publish(next: Theme) {
    const db = getSupabase()
    const { error } = await db
      .from('profiles')
      .update({ theme: next })
      .eq('id', ownerId)
      .select('id')
      .single()
    if (error) throw new Error('Could not save this theme. Please try again.')
    setSaved(next)
    setDraft(null)
    setNotice('Theme saved.')
  }
  return (
    <div className="flex flex-1">
      <div
        className={styles.page}
        data-align={theme.align}
        data-pattern={theme.pattern}
        data-font={theme.font}
        data-layout={theme.layout}
        style={
          {
            '--paper': theme.background,
            '--ink': theme.text,
            '--pop': theme.accent,
          } as CSSProperties
        }
      >
        <div
          className={`mx-auto flex min-h-[calc(100dvh-var(--spacing-navbar))] w-[90%] max-w-[1000px] flex-col ${editing ? 'max-nav:pb-[50dvh]' : ''}`}
        >
          {owner && !editing && (
            <div className="relative mt-5">
              <ProfileActions
                onEdit={() => {
                  setDraft(saved)
                  setNotice('')
                }}
              />
              {notice && (
                <p role="status" className="mt-2 text-right text-xs">
                  {notice}
                </p>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
      {editing && (
        <ThemeEditor value={draft} change={setDraft} cancel={() => setDraft(null)} save={publish} />
      )}
    </div>
  )
}
