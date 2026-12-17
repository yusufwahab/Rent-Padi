import type { ReactNode } from 'react'

export function Prose({
  title,
  children,
  lead,
}: {
  title: string
  lead?: string
  children: ReactNode
}) {
  return (
    <div className="container-page max-w-3xl py-10 lg:py-16">
      <h1 className="text-3xl font-bold text-navy md:text-5xl">{title}</h1>
      {lead && <p className="mt-4 text-lg text-muted">{lead}</p>}
      <div className="mt-8 space-y-5 text-base leading-7 text-ink">{children}</div>
    </div>
  )
}

export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="rounded-xl border-2 border-dashed border-orange bg-orange/10 p-5">
      <p className="font-semibold text-orange-ink">PLACEHOLDER — replace before launch</p>
      <p className="mt-1 text-ink">{children}</p>
    </div>
  )
}
