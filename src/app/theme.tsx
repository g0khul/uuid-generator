'use client'

import { useEffect, useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'

const root = () => document.documentElement
const system = () => matchMedia('(prefers-color-scheme: dark)')
const current = (): Theme => (root().dataset.theme as Theme) || (system().matches ? 'dark' : 'light')
const subscribe = (cb: () => void) => {
  const watch = new MutationObserver(cb)
  watch.observe(root(), { attributeFilter: ['data-theme'] })
  system().addEventListener('change', cb)
  return () => {
    watch.disconnect()
    system().removeEventListener('change', cb)
  }
}

// follows the system until clicked; the choice is kept in localStorage and applied before paint (layout.tsx)
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => null)
  const next = theme === 'dark' ? 'light' : 'dark'

  // the gokhul.dev badge lives in its own shadow DOM, so it is told the theme directly
  useEffect(() => {
    if (theme) document.querySelector('gokhul-badge')?.setAttribute('theme', theme)
  }, [theme])

  const flip = () => {
    root().dataset.theme = next
    try {
      localStorage.theme = next
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`grid size-10 place-items-center rounded-full bg-paper/60 text-faint transition-colors hover:bg-paper hover:text-ink ${theme ? '' : 'invisible'}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {theme === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        )}
      </svg>
    </button>
  )
}
