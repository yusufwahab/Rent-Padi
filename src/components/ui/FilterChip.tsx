import type { ButtonHTMLAttributes } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  onRemove?: () => void
}

/** Toggle chip (`active`) or removable chip (`onRemove`). */
export function FilterChip({ active, onRemove, className, children, ...rest }: Props) {
  if (onRemove) {
    return (
      <span className="inline-flex min-h-8 items-center gap-1 rounded-xl bg-mist pl-3 pr-1 text-sm text-ink">
        {children}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove filter: ${typeof children === 'string' ? children : ''}`}
          className="flex size-8 items-center justify-center rounded-full hover:bg-black/5"
        >
          <X className="size-4" aria-hidden />
        </button>
      </span>
    )
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-9 shrink-0 items-center rounded-xl px-4 text-sm font-medium transition-colors',
        active ? 'bg-navy text-white' : 'bg-mist text-ink hover:bg-mist/70',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
