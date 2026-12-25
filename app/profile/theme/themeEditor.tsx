import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { backdrops, contrastIssue, original, presets, typefaces, type Theme } from './theme'

type Props = {
  value: Theme
  change: (value: Theme) => void
  save: (value: Theme) => Promise<void>
  cancel: () => void
}

const colors = ['background', 'text', 'accent'] as const
const label = 'text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted'
const select = 'h-9 min-w-0 w-40 border border-white/20 bg-surface px-2 text-[13px] font-bold'

function Toggle({
  title,
  options,
  current,
  choose,
}: {
  title: string
  options: string[]
  current: string
  choose: (value: string) => void
}) {
  return (
    <div role="group" aria-label={title} className="flex items-center justify-between">
      <span>{title}</span>
      <div className="flex w-40 border border-line">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={current === option}
            onClick={() => choose(option)}
            className="h-9 flex-1 text-xs font-extrabold capitalize hover:bg-raised aria-pressed:bg-accent/20 aria-pressed:text-bright"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ThemeEditor({ value, change, save, cancel }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const reduced = useReducedMotion()
  const close = useRef<HTMLButtonElement>(null)
  const issue = contrastIssue(value)
  const gradient = value.pattern === 'gradient' || value.pattern === 'radial'
  const colorFields = gradient ? [...colors, 'end'] as const : colors
  useEffect(() => {
    close.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busy) cancel()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [cancel, busy])
  function update(patch: Partial<Theme>) {
    setError('')
    change({ ...value, ...patch })
  }

  return (
    <motion.aside
      aria-label="Theme editor"
      initial={reduced ? false : { opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-x-0 bottom-0 z-30 flex h-[48dvh] flex-col border-t border-line bg-night text-sm font-bold text-foreground shadow-2xl nav:sticky nav:top-navbar nav:h-[calc(100dvh-var(--spacing-navbar))] nav:w-[335px] nav:shrink-0 nav:self-start nav:border-t-0 nav:border-l"
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-5 py-3">
        <i className="fa-solid fa-palette text-accent" aria-hidden />
        <h2 className="mr-auto text-lg font-black">Edit theme</h2>
        <button
          disabled={busy}
          onClick={() => update(original)}
          className="px-2 text-xs text-muted hover:text-white"
        >
          Reset
        </button>
        <button
          ref={close}
          disabled={busy}
          className="size-8 hover:bg-raised"
          aria-label="Cancel theme changes"
          onClick={cancel}
        >
          <i className="fa-solid fa-xmark" />
        </button>
      </div>
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={async (event) => {
          event.preventDefault()
          if (busy || issue) return
          setBusy(true)
          try {
            await save(value)
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to save. Please try again.')
          } finally {
            setBusy(false)
          }
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <fieldset disabled={busy} className="min-w-0 space-y-5 px-5 py-4">
            <div>
              <h3 className={label}>Presets</h3>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {Object.entries(presets).map(([name, preset]) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={Object.keys(preset).every(
                      (k) => value[k as keyof Theme] === preset[k as keyof Theme],
                    )}
                    onClick={() => update(preset)}
                    className="border border-line p-1 text-[11px] hover:border-muted aria-pressed:border-accent aria-pressed:text-bright"
                  >
                    <span
                      className="mb-1 flex h-9 items-center justify-center gap-1"
                      style={{ background: preset.background }}
                    >
                      {colors.slice(1).map((c) => (
                        <span key={c} className="size-3" style={{ background: preset[c] }} />
                      ))}
                    </span>
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2.5 border-t border-line pt-4">
              <h3 className={label}>Colors</h3>
              {colorFields.map((key) => (
                <label className="flex items-center justify-between capitalize" key={key}>
                  {key === 'end' ? 'Gradient end' : key}
                  <span className="flex h-9 w-40 items-center gap-3 border border-line bg-surface px-2 font-mono text-xs uppercase">
                    <input
                      type="color"
                      aria-label={key === 'end' ? 'Gradient end color' : key + ' color'}
                      value={value[key]}
                      onChange={(e) => update({ [key]: e.target.value })}
                      className="h-8 w-9 cursor-pointer"
                    />
                    {value[key]}
                  </span>
                </label>
              ))}
            </div>
            <div className="space-y-3 border-t border-line pt-4">
              <h3 className={label}>Style</h3>
              <label className="flex items-center justify-between">
                Backdrop
                <select
                  className={select}
                  value={value.pattern}
                  onChange={(e) => update({ pattern: e.target.value as Theme['pattern'] })}
                >
                  {Object.entries(backdrops).map(([key, name]) => (
                    <option key={key} value={key}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center justify-between">
                Font
                <select
                  className={select}
                  value={value.font}
                  onChange={(e) => update({ font: e.target.value as Theme['font'] })}
                >
                  {Object.entries(typefaces).map(([key, name]) => (
                    <option key={key} value={key}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <Toggle
                title="Profile"
                options={['left', 'center']}
                current={value.align}
                choose={(align) => update({ align: align as Theme['align'] })}
              />
              <Toggle
                title="Games"
                options={['grid', 'list']}
                current={value.layout}
                choose={(layout) => update({ layout: layout as Theme['layout'] })}
              />
            </div>
          </fieldset>
        </div>
        <div className="shrink-0 border-t border-line px-5 py-3">
          {(issue || error) && (
            <p className="mb-2 text-xs text-bright" role="alert">
              {issue || error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={cancel}
              className="border border-line px-4 hover:bg-raised"
            >
              Cancel
            </button>
            <button
              disabled={busy || !!issue}
              className="h-10 flex-1 bg-accent font-black text-ink enabled:hover:bg-bright disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save theme'}
            </button>
          </div>
        </div>
      </form>
    </motion.aside>
  )
}
