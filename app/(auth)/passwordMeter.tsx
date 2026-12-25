import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const rules = [
  { hint: 'Use at least 12 characters.', test: (value: string) => Array.from(value).length >= 12 },
  { hint: 'Add an uppercase letter.', test: (value: string) => /\p{Lu}/u.test(value) },
  { hint: 'Add a number.', test: (value: string) => /\p{Nd}/u.test(value) },
  { hint: 'Add a symbol like !, @ or #.', test: (value: string) => /[\p{P}\p{S}]/u.test(value) },
]

export function checkPassword(value: string) {
  return rules.map((rule) => rule.test(value))
}

export function PasswordMeter({
  checks,
  focused,
  empty,
}: {
  checks: boolean[]
  focused: boolean
  empty: boolean
}) {
  const reduced = useReducedMotion()
  const score = checks.filter(Boolean).length
  const strong = score === rules.length
  const status = strong ? 'Strong!' : score >= 2 ? 'Almost there' : 'Too weak'
  const color = strong ? 'text-emerald-300' : score >= 2 ? 'text-amber-300' : 'text-bright'
  const missing = rules.find((_, index) => !checks[index])

  return (
    <AnimatePresence>
      {focused && (
        <motion.div
          id="password-meter"
          role="status"
          className="pointer-events-none absolute inset-0 text-xs"
          initial={{ opacity: 0, y: reduced ? 0 : 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.15 }}
        >
          <div className={`absolute top-0 right-0 flex h-5 items-center gap-2 font-bold ${color}`}>
            {empty ? null : status}
            <span hidden={empty} aria-hidden="true" className="h-1 w-14 bg-white/15">
              <motion.span
                className="block h-full origin-left bg-current"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: score / rules.length }}
                transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
              />
            </span>
          </div>
          {missing && (
            <span className="absolute top-full left-0 mt-1 text-muted">{missing.hint}</span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
