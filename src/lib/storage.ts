import type { ZodType } from 'zod'

/** Safe, versioned localStorage helpers. Every read and write is wrapped in try/catch. */
export function readJson<T>(key: string, schema?: ZodType<T>): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (!schema) return parsed as T
    const res = schema.safeParse(parsed)
    return res.success ? res.data : null
  } catch {
    return null
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* storage unavailable */
  }
}
