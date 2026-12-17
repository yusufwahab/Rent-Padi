import type { PricePeriod } from '@/types'
import { formatNaira, periodLabel } from '@/lib/format'
import { cn } from '@/lib/cn'

export function PriceTag({
  price,
  period,
  className,
  large,
}: {
  price: number
  period: PricePeriod | null
  className?: string
  large?: boolean
}) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-baseline gap-1 font-semibold text-navy',
        large ? 'text-2xl' : 'text-base',
        className,
      )}
    >
      <span>{formatNaira(price)}</span>
      {period && <span className="text-sm font-normal text-muted">{periodLabel(period)}</span>}
    </p>
  )
}
