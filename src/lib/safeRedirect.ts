/** Only internal, absolute paths are accepted as a return address. */
export function safeRedirect(path: string | null | undefined, fallback = '/home'): string {
  if (!path) return fallback
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return fallback
  try {
    const url = new URL(path, 'http://internal.invalid')
    if (url.origin !== 'http://internal.invalid') return fallback
  } catch {
    return fallback
  }
  return path
}
