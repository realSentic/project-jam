'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'

import { getSupabase } from '../lib/supabase'

type Profile = {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  bio: string | null
  website: string | null
  social_links: Record<string, string>
}

const input =
  'mt-1.5 block w-full border border-white/20 bg-surface p-3 text-base font-semibold focus:border-bright'
const fields = [
  ['username', 'Username', 24],
  ['display_name', 'Display name', 60],
  ['avatar_url', 'Avatar URL', 2048],
  ['website', 'Website', 2048],
] as const

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [links, setLinks] = useState<[string, string][]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function load() {
      const db = getSupabase()
      const {
        data: { user },
      } = await db.auth.getUser()
      if (!user) {
        window.location.replace('/sign-in')
        return
      }
      const { data, error } = await db
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single<Profile>()
      if (error) throw error
      setProfile(data)
      setLinks(Object.entries(data.social_links))
    }
    load().catch(() => setMessage('Unable to load your profile. Please refresh.'))
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile || busy) return
    const form = new FormData(event.currentTarget)
    const read = (key: string) => String(form.get(key) ?? '').trim()
    const social = Object.fromEntries(links.map(([key, value]) => [key.trim(), value.trim()]))
    if (Object.keys(social).length !== links.length || Object.hasOwn(social, '')) {
      setMessage('Give each social link a unique label.')
      return
    }

    setBusy(true)
    setMessage('')
    try {
      const { error } = await getSupabase()
        .from('profiles')
        .update({
          username: read('username'),
          display_name: read('display_name'),
          avatar_url: read('avatar_url') || null,
          bio: read('bio') || null,
          website: read('website') || null,
          social_links: social,
        })
        .eq('id', profile.id)
        .select('id')
        .single()
      setMessage(
        error
          ? error.code === '23505'
            ? 'That username is taken.'
            : 'Check your profile fields and HTTPS links.'
          : 'Profile saved.',
      )
    } catch {
      setMessage('Unable to save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <Link href="/" className="font-bold text-bright">
        ← Back to home
      </Link>
      <h1 className="mt-8 text-4xl font-black">Edit profile</h1>
      <p className="mt-2 mb-7 text-muted">Anyone can read these fields. Use HTTPS for all links.</p>

      {profile ? (
        <form method="post" className="space-y-5 font-extrabold" onSubmit={save}>
          {fields.map(([key, label, max]) => (
            <label key={key} className="block">
              {label}
              <input
                name={key}
                className={input}
                defaultValue={profile[key] ?? ''}
                maxLength={max}
                required={key === 'username' || key === 'display_name'}
                type={max === 2048 ? 'url' : 'text'}
                pattern={
                  key === 'username'
                    ? '[a-zA-Z0-9_]{3,24}'
                    : max === 2048
                      ? 'https://.+'
                      : undefined
                }
              />
            </label>
          ))}
          <label className="block">
            Bio
            <textarea
              className={input}
              name="bio"
              defaultValue={profile.bio ?? ''}
              maxLength={500}
            />
          </label>

          <fieldset>
            <legend>Social links</legend>
            {links.map(([name, url], index) => (
              <div className="flex items-end gap-2" key={index}>
                <input
                  className={input + ' max-w-[33%]'}
                  required
                  maxLength={50}
                  placeholder="Label"
                  aria-label="Link label"
                  value={name}
                  onChange={(e) =>
                    setLinks(links.map((link, i) => (i === index ? [e.target.value, url] : link)))
                  }
                />
                <input
                  className={input + ' min-w-0'}
                  type="url"
                  pattern="https://.+"
                  required
                  maxLength={2048}
                  aria-label="Social URL"
                  placeholder="https://"
                  value={url}
                  onChange={(e) =>
                    setLinks(links.map((link, i) => (i === index ? [name, e.target.value] : link)))
                  }
                />
                <button
                  type="button"
                  aria-label="Remove link"
                  className="size-12 shrink-0 text-bright"
                  onClick={() => setLinks(links.filter((_, i) => i !== index))}
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            ))}
            {links.length < 12 && (
              <button
                className="mt-3 text-bright"
                type="button"
                onClick={() => setLinks([...links, ['', '']])}
              >
                + Add link
              </button>
            )}
          </fieldset>

          <button className="w-full bg-gold py-3 font-black text-ink" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      ) : (
        !message && 'Loading profile…'
      )}
      <p className="mt-4 text-bright" role="status">
        {message}
      </p>
    </main>
  )
}
