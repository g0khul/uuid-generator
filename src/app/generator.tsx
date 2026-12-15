'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { format, generate, isUuid, MAX, NAMESPACES, versionAt, VERSIONS, type Format, type Namespace, type Version } from '@/lib/uuid'

const COUNTS = [1, 5, 10, 50, 100]
const NS: Namespace[] = ['DNS', 'URL', 'OID', 'X500', 'custom']
const EXAMPLE: Record<Namespace, string> = {
  DNS: 'example.com', URL: 'https://example.com/page', OID: '1.3.6.1.4.1', X500: 'cn=Jane,o=Example', custom: 'any text',
}
const PLACEHOLDER = '00000000-0000-4000-0000-000000000000'
const FORMATS: { key: keyof Format; label: string }[] = [
  { key: 'upper', label: 'Uppercase' },
  { key: 'hyphens', label: 'Hyphens' },
  { key: 'braces', label: 'Braces' },
]

// random ids exist only in the browser: the prerendered HTML shows a blank ticket, then the first id appears
const noop = () => () => {}
let first: string[] | undefined
const firstIds = () => (first ??= generate('v4', 1))

export default function Generator() {
  const [version, setVersion] = useState<Version>('v4')
  const [count, setCount] = useState(1)
  const [countText, setCountText] = useState('1')
  const [fmt, setFmt] = useState<Format>({ upper: false, hyphens: true, braces: false })
  const [ids, setIds] = useState<string[] | null>(null)
  const [batch, setBatch] = useState(0)
  const [ns, setNs] = useState<Namespace>('DNS')
  const [customNs, setCustomNs] = useState('')
  const [name, setName] = useState('')
  const [copied, setCopied] = useState<number | 'all' | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const named = VERSIONS.find((v) => v.id === version)?.named
  const nsValue = ns === 'custom' ? customNs.trim() : NAMESPACES[ns]
  const nsOk = isUuid(nsValue)

  const browser = useSyncExternalStore(noop, () => true, () => false)
  const roll = useCallback((v: Version, n: number) => {
    setIds(generate(v, n))
    setBatch((b) => b + 1)
  }, [])

  const namedId = useMemo(() => (named && nsOk ? generate(version, 1, nsValue, name)[0] : null), [named, nsOk, version, nsValue, name])
  const shown = (named ? (namedId ? [namedId] : []) : (ids ?? (browser ? firstIds() : []))).map((id) => format(id, fmt))

  const regen = useCallback(() => roll(version, count), [roll, version, count])
  const pick = (v: Version) => {
    setVersion(v)
    if (!VERSIONS.find((x) => x.id === v)?.named) roll(v, count)
  }
  const setN = (n: number) => {
    setCount(n)
    setCountText(String(n))
    roll(version, n)
  }
  const typeN = (t: string) => {
    setCountText(t)
    const n = Number(t)
    if (Number.isInteger(n) && n >= 1 && n <= MAX) {
      setCount(n)
      roll(version, n)
    }
  }

  const copy = async (text: string, key: number | 'all') => {
    if (!(await write(text))) return
    setCopied(key)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), 1400)
  }
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([shown.join('\n') + '\n'], { type: 'text/plain' }))
    a.download = `uuid-${version}.txt`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  // R tears off a new ticket, unless typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (named || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== 'r' || t.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      regen()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [named, regen])

  const many = shown.length > 1
  const status = named
    ? nsOk ? 'Same name and namespace, same UUID' : 'Namespace must be a UUID'
    : `${count} ${count === 1 ? 'UUID' : 'UUIDs'}`

  return (
    <div className="grid gap-5">
      {/* versions */}
      <div role="group" aria-label="UUID version" className="grid grid-cols-3 gap-1.5 md:grid-cols-6">
        {VERSIONS.map((v) => {
          const on = v.id === version
          return (
            <button
              key={v.id}
              type="button"
              aria-pressed={on}
              onClick={() => pick(v.id)}
              className={`rounded-lg px-2 py-2 text-left transition-colors sm:px-2.5 ${on ? 'bg-ink text-paper' : 'bg-paper/60 hover:bg-paper'}`}
            >
              <span className="block font-mono text-[15px] font-bold">{v.id}</span>
              <span className={`block truncate text-[11.5px] min-[360px]:text-[12.5px] ${on ? 'text-paper/75' : 'text-faint'}`}>{v.label}</span>
            </button>
          )
        })}
      </div>

      {/* options */}
      <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        {named ? (
          <div className="grid w-full gap-2.5">
            <Row label="Namespace">
              {NS.map((k) => (
                <Toggle key={k} on={ns === k} onClick={() => setNs(k)}>{k === 'custom' ? 'Custom' : k}</Toggle>
              ))}
            </Row>
            {ns === 'custom' && (
              <Field value={customNs} onChange={setCustomNs} placeholder="Namespace UUID" label="Namespace UUID" bad={customNs.trim() !== '' && !nsOk} />
            )}
            <Field value={name} onChange={setName} placeholder={`Name, like ${EXAMPLE[ns]}`} label="Name" />
          </div>
        ) : (
          <Row label="How many">
            {COUNTS.map((n) => (
              <Toggle key={n} on={count === n} onClick={() => setN(n)} className="font-mono">{n}</Toggle>
            ))}
            <input
              aria-label={`Any number from 1 to ${MAX}`}
              inputMode="numeric"
              value={countText}
              onChange={(e) => typeN(e.target.value.replace(/\D/g, ''))}
              onBlur={() => setCountText(String(count))}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              className={`h-8 w-[52px] rounded-full border bg-paper px-2 text-center font-mono text-[12px] outline-none focus:border-red ${COUNTS.includes(count) ? 'border-rule' : 'border-red text-red'}`}
            />
          </Row>
        )}
        <Row label="Format">
          {FORMATS.map((f) => (
            <Toggle key={f.key} on={fmt[f.key]} onClick={() => setFmt((x) => ({ ...x, [f.key]: !x[f.key] }))}>{f.label}</Toggle>
          ))}
        </Row>
      </div>

      {/* the ticket */}
      <section aria-label="Generated UUIDs" className="ticket">
        <p className="px-4 pt-5 text-[13px] text-faint sm:px-6">{status}</p>

        <div key={batch} className="print">
          {!many ? (
            <button
              type="button"
              disabled={!shown.length}
              onClick={() => copy(shown[0], 0)}
              title="Copy"
              style={{ "--len": (shown[0] ?? PLACEHOLDER).length } as CSSProperties}
              className="big block w-full pt-3 pb-7 text-left font-mono whitespace-nowrap"
            >
              {shown[0] ? <Id text={shown[0]} /> : <span className="text-rule">{format(PLACEHOLDER, fmt)}</span>}
            </button>
          ) : (
            <ol className="max-h-[min(60vh,540px)] overflow-auto px-3 pt-2 pb-4">
              {shown.map((id, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => copy(id, i)}
                    className="flex w-full items-baseline gap-3 rounded-md px-3 py-1.5 text-left hover:bg-counter"
                  >
                    <span className="w-8 shrink-0 text-right font-mono text-[11px] text-faint tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1 font-mono text-[12px] break-all sm:text-[13.5px]"><Id text={id} /></span>
                    <span className={`shrink-0 text-[12px] ${copied === i ? 'text-red' : 'invisible'}`}>Copied</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="strip flex items-center gap-2">
          <Btn primary disabled={!shown.length} onClick={() => copy(shown.join('\n'), many ? 'all' : 0)}>
            {copied === 'all' || (copied === 0 && !many) ? 'Copied' : many ? 'Copy all' : 'Copy'}
          </Btn>
          {!named && (
            <Btn onClick={regen} title="Press R">
              {many ? 'New batch' : 'New UUID'}
              <kbd className="hidden rounded border border-rule px-1 font-mono text-[10px] text-faint sm:inline">R</kbd>
            </Btn>
          )}
          {many && <Btn onClick={download} className="ml-auto">Download .txt</Btn>}
        </div>
      </section>
      <span aria-live="polite" className="sr-only">{copied !== null ? 'Copied to clipboard' : ''}</span>
    </div>
  )
}

/** a UUID with its version digit in red */
function Id({ text }: { text: string }) {
  const i = versionAt(text)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <span className="text-red" title="Version digit">{text[i]}</span>
      {text.slice(i + 1)}
    </>
  )
}

// Clipboard API first; the old selection copy covers blocked permissions and embedded frames
async function write(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = text
    t.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="w-full text-[13px] text-faint sm:mr-1.5 sm:w-auto">{label}</span>
      {children}
    </div>
  )
}

function Toggle({ on, className = '', ...p }: { on: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={on}
      {...p}
      className={`h-8 min-w-8 rounded-full border px-2.5 text-[13px] sm:px-3 transition-colors ${on ? 'border-red bg-red-soft text-red' : 'border-rule bg-paper/60 hover:border-faint'} ${className}`}
    />
  )
}

function Btn({ primary, className = '', ...p }: { primary?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...p}
      className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors disabled:opacity-40 ${primary ? 'min-w-[84px] justify-center bg-red text-paper enabled:hover:brightness-110' : 'hover:bg-counter'} ${className}`}
    />
  )
}

function Field({ value, onChange, placeholder, label, bad }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; bad?: boolean }) {
  return (
    <input
      aria-label={label}
      aria-invalid={bad || undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      spellCheck={false}
      autoComplete="off"
      className={`h-11 w-full rounded-lg border bg-paper px-3.5 font-mono text-[13px] outline-none placeholder:text-faint focus:border-red ${bad ? 'border-red' : 'border-rule'}`}
    />
  )
}
