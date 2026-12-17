import type { ReactNode } from 'react'
import { AlertTriangle, Inbox } from 'lucide-react'
import { Button, LinkButton } from './Button'
import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton', className)} />
}

export function EmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string
  body?: string
  action?: { label: string; to: string } | { label: string; onClick: () => void }
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-white px-6 py-12 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-band text-navy">
        {icon ?? <Inbox className="size-6" aria-hidden />}
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {body && <p className="max-w-md text-muted">{body}</p>}
      {action &&
        ('to' in action ? (
          <LinkButton to={action.to} className="mt-2">
            {action.label}
          </LinkButton>
        ) : (
          <Button onClick={action.onClick} className="mt-2">
            {action.label}
          </Button>
        ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-danger/30 bg-red-50 px-6 py-10 text-center"
    >
      <AlertTriangle className="size-8 text-danger" aria-hidden />
      <h2 className="text-lg font-semibold">We couldn’t load this</h2>
      <p className="max-w-md text-muted">{message ?? 'Something went wrong. Please try again.'}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
