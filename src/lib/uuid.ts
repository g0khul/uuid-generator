import { v1, v3, v4, v5, v6, v7, validate } from 'uuid'

export type Version = 'v4' | 'v7' | 'v1' | 'v6' | 'v5' | 'v3'

// order = how often people want them; `named` versions hash a namespace + name instead of generating fresh ids
export const VERSIONS: { id: Version; label: string; named?: true }[] = [
  { id: 'v4', label: 'Random' },
  { id: 'v7', label: 'Time-ordered' },
  { id: 'v1', label: 'Timestamp' },
  { id: 'v6', label: 'Sortable v1' },
  { id: 'v5', label: 'Name + SHA-1', named: true },
  { id: 'v3', label: 'Name + MD5', named: true },
]

// RFC 9562 predefined namespaces
export const NAMESPACES = {
  DNS: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
  URL: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
} as const
export type Namespace = keyof typeof NAMESPACES | 'custom'

export const MAX = 1000

export interface Format {
  upper: boolean
  hyphens: boolean
  braces: boolean
}

/** where the version digit sits in a formatted id: the 13th hex digit, whatever the format */
export function versionAt(s: string): number {
  let n = 0
  for (let i = 0; i < s.length; i++) if (/[0-9a-f]/i.test(s[i]) && ++n === 13) return i
  return -1
}

export const isUuid = (s: string) => validate(s.trim())

/** `count` ids of `version`; named versions are deterministic, so they always give exactly one */
export function generate(version: Version, count: number, ns = NAMESPACES.DNS as string, name = ''): string[] {
  const n = Math.min(Math.max(1, Math.floor(count) || 1), MAX)
  switch (version) {
    case 'v5': return [v5(name, ns)]
    case 'v3': return [v3(name, ns)]
    case 'v1': return Array.from({ length: n }, () => v1())
    case 'v6': return Array.from({ length: n }, () => v6())
    case 'v7': return Array.from({ length: n }, () => v7())
    default: return Array.from({ length: n }, () => v4())
  }
}

export function format(id: string, f: Format): string {
  let s = f.hyphens ? id : id.replaceAll('-', '')
  if (f.upper) s = s.toUpperCase()
  return f.braces ? `{${s}}` : s
}
