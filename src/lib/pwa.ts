import { readJson, writeJson } from '@/lib/storage'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'rentpadi:install-dismissed'
const DISMISS_DAYS = 7

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent)

export function recentlyDismissed(): boolean {
  const at = readJson<number>(DISMISS_KEY)
  return typeof at === 'number' && Date.now() - at < DISMISS_DAYS * 86_400_000
}

export const rememberDismissed = () => writeJson(DISMISS_KEY, Date.now())

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  })
}
