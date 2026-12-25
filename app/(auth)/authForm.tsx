'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'

import { getSupabase } from '../lib/supabase'
import { checkPassword, PasswordMeter } from './passwordMeter'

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
  const [checks, setChecks] = useState(() => checkPassword(''))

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
    if (signup && !checkPassword(password).every(Boolean)) {
      setChecks(checkPassword(password))
      return
    }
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
          setNotice('Open the link in your email to finish setting up your Project Jam account.')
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

  if (signup && notice) {
    return (
      <section className="text-left" aria-labelledby="verification-title">
        <svg
          aria-hidden="true"
          viewBox="0 0 28 22"
          shapeRendering="crispEdges"
          className="mb-5 w-14"
        >
          <path fill="#ff576e" d="M0 7h2V5h3V3h4V1h10v2h4v2h3v2h2v15H0z" />
          <path fill="#fffaf1" d="M4 2h20v16H4z" />
          <path
            fill="#ed3553"
            d="M9 6h1V5h3v1h2V5h3v1h1v3h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1V9H9z"
          />
          <path fill="#ff8592" d="M0 7h2v2h3v2h3v2h3v2h6v-2h3v-2h3V9h3V7h2v13H0z" />
          <path fill="#ff576e" d="M0 20h3v-2h3v-2h3v-2h10v2h3v2h3v2h3v2H0z" />
        </svg>
        <h1
          id="verification-title"
          className="text-[clamp(28px,7vw,36px)] leading-tight font-black tracking-tight"
        >
          Check your email
        </h1>
        <p role="status" className="mt-3 leading-6 font-medium text-pretty text-muted">
          {notice}
        </p>
        <p className="mt-6 flex flex-wrap items-baseline gap-x-2 border-t border-line pt-5 text-sm text-muted">
          Already have an account?
          <Link
            href="/sign-in"
            className="font-extrabold whitespace-nowrap text-bright hover:underline"
          >
            Sign in <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
          </Link>
        </p>
      </section>
    )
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
                checks={signup ? checks : undefined}
                onPassword={signup ? (value) => setChecks(checkPassword(value)) : undefined}
              />
            )}
          </div>

          {reset && <p className="mt-1.5 text-[13px] text-muted">Use at least 8 characters.</p>}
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
            disabled={busy || (signup && !checks.every(Boolean))}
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
  checks?: boolean[]
  onPassword?: (value: string) => void
}

function Field({ name, label, placeholder, icon, signin, onPassword, checks }: FieldProps) {
  const [visible, setVisible] = useState(false)
  const [focused, setFocused] = useState(false)
  const [empty, setEmpty] = useState(true)
  const password = name === 'password'
  return (
    <div className="relative">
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
          minLength={password && !signin && !onPassword ? 8 : undefined}
          aria-describedby={checks && focused ? 'password-meter' : undefined}
          onFocus={
            checks
              ? (event) => {
                  setEmpty(!event.currentTarget.value)
                  setFocused(true)
                }
              : undefined
          }
          onBlur={checks ? () => setFocused(false) : undefined}
          onChange={
            onPassword
              ? (event) => {
                  setEmpty(!event.currentTarget.value)
                  onPassword(event.currentTarget.value)
                }
              : undefined
          }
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
      {checks && <PasswordMeter checks={checks} focused={focused} empty={empty} />}
    </div>
  )
}
