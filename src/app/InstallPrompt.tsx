import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, MoreVertical, PlusSquare, Share, X, Zap, Bookmark, Gauge } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  isIos,
  isStandalone,
  recentlyDismissed,
  rememberDismissed,
  type BeforeInstallPromptEvent,
} from '@/lib/pwa'

const perks = [
  { Icon: Zap, text: 'Opens in one tap' },
  { Icon: Bookmark, text: 'Saved homes ready' },
  { Icon: Gauge, text: 'Loads fast' },
]

/** Friendly "add to home screen" card. Uses the browser's install prompt where it exists, and shows steps on iPhone. */
export default function InstallPrompt() {
  const { pathname } = useLocation()
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [open, setOpen] = useState(false)
  const ios = isIos()

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvent(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setOpen(false)
      setEvent(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const canShow = Boolean(event) || (ios && !isStandalone() && !recentlyDismissed())
  useEffect(() => {
    if (!canShow) return
    const t = setTimeout(() => setOpen(true), 3500)
    return () => clearTimeout(t)
  }, [canShow])

  // Stay out of the way on the splash and onboarding screens.
  if (!open || pathname === '/' || pathname === '/welcome') return null

  const close = () => {
    rememberDismissed()
    setOpen(false)
  }
  const install = async () => {
    if (!event) return
    await event.prompt()
    const { outcome } = await event.userChoice
    setEvent(null)
    if (outcome === 'accepted') setOpen(false)
    else close()
  }

  return (
    <div
      role="dialog"
      aria-labelledby="install-title"
      aria-describedby="install-desc"
      className="fixed inset-x-3 bottom-20 z-[55] mx-auto max-w-md overflow-hidden rounded-3xl bg-navy text-white shadow-2xl lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-orange/25 blur-2xl"
      />
      <button
        type="button"
        onClick={close}
        aria-label="Not now"
        className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10"
      >
        <X className="size-5" aria-hidden />
      </button>
      <div className="relative space-y-4 p-5">
        <div className="flex items-center gap-4 pr-8">
          <img
            src="/icons/icon-192.png"
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-2xl shadow-lg ring-1 ring-white/20"
          />
          <div>
            <h2 id="install-title" className="text-lg font-bold leading-6 !text-white">
              Install Rentpadi
            </h2>
            <p id="install-desc" className="text-sm text-white/85">
              Add it to your home screen and open it like any other app.
            </p>
          </div>
        </div>
        <ul className="grid grid-cols-3 gap-2 text-center text-xs">
          {perks.map(({ Icon, text }) => (
            <li
              key={text}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/10 px-2 py-3"
            >
              <Icon className="size-5 text-orange" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        {event ? (
          <div className="flex gap-3">
            <Button variant="light" size="lg" className="flex-1" onClick={install}>
              <Download className="size-5" aria-hidden />
              Install app
            </Button>
            <Button variant="outline-light" size="lg" onClick={close}>
              Not now
            </Button>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl bg-white/10 p-4 text-sm">
            <p className="font-semibold">To install on your iPhone or iPad:</p>
            <ol className="space-y-2">
              <li className="flex items-center gap-2">
                <Share className="size-5 shrink-0 text-orange" aria-hidden />
                <span>
                  Tap the <strong>Share</strong> button in Safari
                </span>
              </li>
              <li className="flex items-center gap-2">
                <PlusSquare className="size-5 shrink-0 text-orange" aria-hidden />
                <span>
                  Choose <strong>Add to Home Screen</strong>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <MoreVertical className="size-5 shrink-0 text-orange" aria-hidden />
                <span>
                  Tap <strong>Add</strong>. Done!
                </span>
              </li>
            </ol>
            <Button variant="outline-light" className="w-full" onClick={close}>
              Got it
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
