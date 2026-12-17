import * as RadixDialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  /** `sheet` slides up from the bottom on mobile (used for filters). */
  variant?: 'modal' | 'sheet' | 'fullscreen'
  hideTitle?: boolean
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  variant = 'modal',
  hideTitle,
}: Props) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/50',
            variant === 'fullscreen' && 'bg-black/90',
          )}
        />
        <RadixDialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            'fixed z-50 flex flex-col bg-white shadow-xl focus:outline-none',
            variant === 'modal' &&
              'left-1/2 top-1/2 max-h-[90dvh] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6',
            variant === 'sheet' &&
              'inset-x-0 bottom-0 max-h-[90dvh] rounded-t-3xl p-5 md:inset-x-auto md:left-1/2 md:top-1/2 md:bottom-auto md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl',
            variant === 'fullscreen' && 'inset-0 bg-transparent p-4 text-white shadow-none',
          )}
        >
          <div className={cn('mb-3 flex items-start justify-between gap-4', hideTitle && 'mb-0')}>
            <RadixDialog.Title
              className={cn(
                'text-lg font-semibold',
                hideTitle && 'sr-only',
                variant === 'fullscreen' && 'text-white',
              )}
            >
              {title}
            </RadixDialog.Title>
            <RadixDialog.Close
              aria-label="Close"
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-black/5',
                variant === 'fullscreen' &&
                  'absolute right-4 top-4 z-10 bg-black/40 text-white hover:bg-black/60',
              )}
            >
              <X className="size-5" aria-hidden />
            </RadixDialog.Close>
          </div>
          {description ? (
            <RadixDialog.Description className="mb-3 text-muted">
              {description}
            </RadixDialog.Description>
          ) : (
            <RadixDialog.Description className="sr-only">{title}</RadixDialog.Description>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
