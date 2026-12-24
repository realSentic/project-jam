'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'

import { getSupabase } from '../lib/supabase'

const screens = {
  'sign-up': ['Join Project Jam', 'Create a profile to host and join game jams.', 'Create account'],
  'sign-in': ['Welcome back', 'Sign in to your Project Jam account.', 'Sign in'],
  'forgot-password': [
    'Forgot password?',
    'Enter your email to request a password reset link.',
    'Send reset link',
  ],
  'reset-password': ['Reset password', 'Choose a new password for your account.', 'Save password'],
}
type Mode = keyof typeof screens

export function AuthForm({ mode }: { mode: Mode }) {
  const [title, subtitle, action] = screens[mode]
  const signup = mode === 'sign-up'
  const signin = mode === 'sign-in'
  const reset = mode === 'reset-password'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const supabase = getSupabase()
    if (reset) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data.user) setError('This link is invalid or expired. Request a new link.')
      })
    }
  }, [reset])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email') ?? '').trim()
    const password = String(values.get('password') ?? '')
    setBusy(true)
    setError('')

    try {
      const db = getSupabase()
      if (signup) {
        const username = String(values.get('username')).trim()
        const { data: available, error: checkError } = await db.rpc('username_available', {
          candidate: username,
        })
        if (checkError) throw checkError
        if (!available) {
          setError('That username is taken. Try another one.')
          return
        }

        const { data, error } = await db.auth.signUp({
          email,
          password,
          options: { data: { username }, emailRedirectTo: window.location.origin + '/' },
        })
        if (error) throw error
        if (!data.session) {
          setNotice(
            'Check your inbox for a verification link. If you already have an account, sign in instead.',
          )
          return
        }
      } else if (signin) {
        const { error } = await db.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (reset) {
        const { error } = await db.auth.updateUser({ password })
        if (error) throw error
        setNotice('Your password has been updated.')
        return
      } else {
        const { error } = await db.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/reset-password',
        })
        if (error) throw error
        setNotice('If there’s an account for that email, we’ve sent a password reset link.')
        return
      }
      window.location.replace('/')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to connect. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1 className="text-4xl leading-[1.1] font-[1000] tracking-[-.04em] text-white">
        {notice ? (reset ? 'Password updated' : 'Check your email') : title}
      </h1>
      <p className="mt-2 leading-6 text-muted" role="status">
        {notice || subtitle}
      </p>

      {!notice && (
        <form method="post" onSubmit={submit} className="mt-6">
          <div className="space-y-4">
            {signup && (
              <Field name="username" label="Username" placeholder="Choose a username" icon="user" />
            )}
            {!reset && (
              <Field
                name="email"
                label="Email address"
                placeholder="you@example.com"
                icon="envelope"
              />
            )}
            {mode !== 'forgot-password' && (
              <Field
                name="password"
                label={reset ? 'New password' : 'Password'}
                placeholder={signin ? 'Enter your password' : 'Create a password'}
                icon="lock"
                signin={signin}
              />
            )}
          </div>

          {(signup || reset) && (
            <p className="mt-1.5 text-[13px] text-muted">Use at least 8 characters.</p>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm font-bold text-red-300">
              {error}{' '}
              {reset && (
                <Link href="/forgot-password" className="underline">
                  Request a new link
                </Link>
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 flex h-[50px] w-full items-center justify-center gap-3 bg-gold text-[17px] font-black text-ink hover:bg-gold-hover disabled:opacity-60"
          >
            {busy ? 'Please wait…' : action}{' '}
            <i className="fa-solid fa-arrow-right text-sm" aria-hidden="true" />
          </button>
          {signup && (
            <p className="mt-3 text-center text-sm text-muted">
              We’ll email you a verification link.
            </p>
          )}
        </form>
      )}

      <p className="mt-6 text-center text-[15px] text-muted">
        {signin ? 'New to Project Jam?' : signup ? 'Already have an account?' : ''}
        <Link
          className="ml-1 font-black text-bright hover:underline"
          href={signin ? '/sign-up' : reset && notice ? '/' : '/sign-in'}
        >
          {signin ? 'Create an account' : reset && notice ? 'Back to home' : 'Sign in'}
        </Link>
      </p>
    </>
  )
}

type FieldProps = {
  name: 'username' | 'email' | 'password'
  label: string
  placeholder: string
  icon: string
  signin?: boolean
}

function Field({ name, label, placeholder, icon, signin }: FieldProps) {
  const [visible, setVisible] = useState(false)
  const password = name === 'password'
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[15px] font-extrabold">
        <label htmlFor={name}>{label}</label>
        {signin && (
          <Link href="/forgot-password" className="text-sm text-bright hover:underline">
            Forgot password?
          </Link>
        )}
      </div>
      <div className="flex h-12 items-center gap-3 border border-[#484560] bg-[#151523] pl-3.5 text-muted focus-within:border-accent">
        <i className={`fa-solid fa-${icon} min-w-4 text-center text-sm`} aria-hidden="true" />
        <input
          required
          id={name}
          name={name}
          type={name === 'email' ? 'email' : password && !visible ? 'password' : 'text'}
          autoComplete={password ? (signin ? 'current-password' : 'new-password') : name}
          pattern={name === 'username' ? '[A-Za-z0-9_]{3,24}' : undefined}
          title={name === 'username' ? '3–24 letters, numbers or underscores' : undefined}
          minLength={password && !signin ? 8 : undefined}
          className="h-full min-w-0 flex-1 text-foreground outline-none! placeholder:text-muted md:text-[15px]"
          placeholder={placeholder}
        />
        {password && (
          <button
            type="button"
            className="size-11 hover:text-white"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}
          >
            <i
              aria-hidden="true"
              className={visible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}
            />
          </button>
        )}
      </div>
    </div>
  )
}
