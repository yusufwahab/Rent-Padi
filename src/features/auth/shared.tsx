import { Info } from 'lucide-react'
import { site } from '@/config/site'

export function DemoNote() {
  return (
    <p className="mt-6 flex gap-2 rounded-lg bg-band p-3 text-sm text-ink">
      <Info className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden />
      <span>
        <strong>Demo version.</strong> Please don’t use a real password. Use{' '}
        <code className="rounded bg-white px-1">{site.demoPassword}</code> with{' '}
        <code className="rounded bg-white px-1">renter@rentpadi.test</code>,{' '}
        <code className="rounded bg-white px-1">agent@rentpadi.test</code> or{' '}
        <code className="rounded bg-white px-1">admin@rentpadi.test</code>.
      </span>
    </p>
  )
}

export function AuthTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-6 text-center">
      <h1 className="font-display text-[30px] font-bold leading-[34px] tracking-[-0.005em] text-ink">
        {children}
      </h1>
      {sub && <p className="mt-3 text-sm text-muted">{sub}</p>}
    </div>
  )
}
