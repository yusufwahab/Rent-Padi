import { initials } from '@/lib/format'
import { cn } from '@/lib/cn'

const palette = [
  'bg-navy text-white',
  'bg-orange-ink text-white',
  'bg-call-dark text-white',
  'bg-message text-white',
  'bg-[#6d28d9] text-white',
]

function pick(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return palette[h % palette.length]
}

/** Initials on a coloured circle. Real photos are never used for avatars. */
export function Avatar({
  name,
  size = 40,
  className,
}: {
  name: string
  size?: number
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold',
        pick(name),
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.38) }}
    >
      {initials(name)}
    </span>
  )
}
