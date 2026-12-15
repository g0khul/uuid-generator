'use client'

import { useEffect, useState } from 'react'
import { REPO } from '@/lib/site'

const KEY = `stars:${REPO}`
const compact = new Intl.NumberFormat('en', { notation: 'compact' })

// the star count comes from GitHub's public API (no token: the repo is public), once per browser session
function loadStars(signal: AbortSignal): Promise<number> {
  try {
    const saved = sessionStorage.getItem(KEY)
    if (saved) return Promise.resolve(Number(saved))
  } catch {}
  return fetch(`https://api.github.com/repos/${REPO}`, { signal })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ stargazers_count: n }: { stargazers_count: number }) => {
      try {
        sessionStorage.setItem(KEY, String(n))
      } catch {}
      return n
    })
}

export default function GitHub() {
  const [stars, setStars] = useState<number | null>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    loadStars(ctrl.signal).then(setStars, () => {}) // no count is fine: the button still links to the repo
    return () => ctrl.abort()
  }, [])

  return (
    <a
      href={`https://github.com/${REPO}`}
      target="_blank"
      rel="noopener"
      aria-label={`Star on GitHub${stars === null ? '' : `, ${stars} ${stars === 1 ? 'star' : 'stars'}`}`}
      title="Source code on GitHub"
      className="inline-flex h-10 items-center gap-2 rounded-full bg-paper/60 px-3.5 text-[14px] font-semibold transition-colors hover:bg-paper"
    >
      <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
      <span className="hidden sm:inline">Star</span>
      {stars !== null && (
        <span className="border-l border-rule pl-2 font-mono text-[12px] font-normal text-faint tabular-nums">{compact.format(stars)}</span>
      )}
    </a>
  )
}
