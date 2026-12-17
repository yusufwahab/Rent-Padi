import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useSavedIds, useToggleSave } from '@/lib/queries'
import { useRequireAuth } from '@/app/session'
import { useToast } from '@/components/ui/Toast'

/** One clear heart: outlined by default, filled when saved. Sits on a plain white disc. */
export function HeartButton({
  propertyId,
  className,
  large,
}: {
  propertyId: string
  className?: string
  large?: boolean
}) {
  const { data: ids } = useSavedIds()
  const toggle = useToggleSave()
  const requireAuth = useRequireAuth()
  const toast = useToast()
  const saved = ids?.includes(propertyId) ?? false
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved' : 'Save property'}
      onClick={(e) => {
        e.preventDefault()
        requireAuth(() =>
          toggle.mutate(propertyId, {
            onSuccess: (now) => toast(now ? 'Saved to your list' : 'Removed from saved'),
            onError: () => toast('Could not update saved homes', 'error'),
          }),
        )
      }}
      className={cn(
        'relative z-10 flex items-center justify-center rounded-full bg-white/95 text-navy shadow transition-transform hover:scale-105',
        large ? 'size-11' : 'size-9',
        className,
      )}
    >
      <Heart
        className={cn(
          large ? 'size-5' : 'size-[18px]',
          saved ? 'fill-danger text-danger' : 'fill-none',
        )}
        aria-hidden
      />
    </button>
  )
}
