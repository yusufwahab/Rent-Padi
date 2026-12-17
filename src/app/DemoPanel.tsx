import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { FlaskConical } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { devFlags, services } from '@/services'
import { site } from '@/config/site'
import type { Role } from '@/types'
import { useRefreshSession, useSession } from './session'

const accounts: { role: Role; label: string; email: string }[] = [
  { role: 'renter', label: 'Renter', email: 'renter@rentpadi.test' },
  { role: 'agent', label: 'Agent', email: 'agent@rentpadi.test' },
  { role: 'admin', label: 'Admin', email: 'admin@rentpadi.test' },
]

export default function DemoPanel() {
  const [open, setOpen] = useState(false)
  const [failing, setFailing] = useState(devFlags.failing)
  const { user } = useSession()
  const refresh = useRefreshSession()
  const toast = useToast()
  const navigate = useNavigate()
  const qc = useQueryClient()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-36 left-3 z-30 flex size-11 items-center justify-center gap-1.5 rounded-full bg-ink text-sm lg:h-11 lg:w-auto lg:px-4 font-medium text-white shadow-lg hover:bg-ink/90 lg:bottom-4"
        aria-label="Open demo panel"
      >
        <FlaskConical className="size-4" aria-hidden />
        <span className="hidden lg:inline">Demo</span>
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Demo panel"
        description="Rentpadi is a frontend demo. Nothing here talks to a server."
      >
        <div className="space-y-6 pb-2">
          <section aria-labelledby="demo-acc">
            <h3 id="demo-acc" className="mb-2 text-sm font-semibold">
              Switch demo account
            </h3>
            <div className="grid gap-2">
              {accounts.map((a) => (
                <Button
                  key={a.role}
                  variant={user?.email === a.email ? 'primary' : 'outline'}
                  onClick={async () => {
                    const u = await services.auth.switchDemoAccount(a.role)
                    await refresh(u)
                    setOpen(false)
                    toast(`Signed in as demo ${a.label.toLowerCase()}`)
                    navigate(
                      a.role === 'admin'
                        ? '/admin'
                        : a.role === 'agent'
                          ? '/agent/listings'
                          : '/home',
                    )
                  }}
                >
                  {a.label} · {a.email}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">
              The demo password is{' '}
              <code className="rounded bg-band px-1.5 py-0.5">{site.demoPassword}</code>.
            </p>
          </section>
          {import.meta.env.DEV && (
            <section>
              <h3 className="mb-2 text-sm font-semibold">Developer tools</h3>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={failing}
                  onChange={(e) => {
                    devFlags.setFailing(e.target.checked)
                    setFailing(e.target.checked)
                    qc.invalidateQueries()
                  }}
                />
                Make every request fail (to test error states)
              </label>
            </section>
          )}
          <section>
            <h3 className="mb-2 text-sm font-semibold">Reset</h3>
            <Button
              variant="outline"
              className="w-full"
              onClick={async () => {
                devFlags.setFailing(false)
                setFailing(false)
                await services.auth.resetDemoData()
                await refresh(null)
                setOpen(false)
                toast('Demo data reset')
                navigate('/')
              }}
            >
              Reset demo data
            </Button>
          </section>
        </div>
      </Dialog>
    </>
  )
}
