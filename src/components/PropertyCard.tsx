import { Link } from 'react-router-dom'
import { Bath, BedDouble, MapPin } from 'lucide-react'
import type { Property } from '@/types'
import { Img } from '@/components/ui/Img'
import { PriceTag } from './PriceTag'
import { HeartButton } from './HeartButton'
import { buttonClasses } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

interface Props {
  property: Property
  /** `compact` is the 2-column mobile card from the design; `full` adds a View Details button. */
  variant?: 'compact' | 'full'
  className?: string
}

export function PropertyCard({ property: p, variant = 'compact', className }: Props) {
  const cover = p.images.find((i) => i.isCover) ?? p.images[0]
  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-card bg-white p-2.5 shadow-card',
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-photo bg-band">
        {cover ? (
          <Img
            src={cover.src}
            alt={cover.alt}
            width={400}
            height={variant === 'full' ? 260 : 220}
            className={cn(
              'w-full object-cover',
              variant === 'full' ? 'aspect-[16/10]' : 'aspect-[4/3]',
            )}
          />
        ) : (
          <div className="aspect-[4/3]" />
        )}
        <HeartButton propertyId={p.id} className="absolute right-2 top-2" />
        {p.status !== 'live' && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-0.5 text-xs font-medium capitalize text-white">
            {p.status}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pb-1 pt-3">
        <h3 className="text-[15px] font-semibold leading-5">
          <Link
            to={`/properties/${p.id}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-0"
          >
            {p.title}
          </Link>
        </h3>
        <p className="flex items-start gap-1 text-sm text-muted">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            {p.area}, {p.city}
          </span>
        </p>
        {variant === 'full' && (
          <p className="mt-1 flex items-center gap-3 text-sm text-muted">
            <span className="flex items-center gap-1">
              <BedDouble className="size-4" aria-hidden />
              {p.bedrooms}
              <span className="sr-only"> bedrooms</span>
            </span>
            <span className="flex items-center gap-1">
              <Bath className="size-4" aria-hidden />
              {p.bathrooms}
              <span className="sr-only"> bathrooms</span>
            </span>
          </p>
        )}
        <PriceTag price={p.price} period={p.pricePeriod} className="mt-auto pt-1" />
        {variant === 'full' && (
          <span aria-hidden className={buttonClasses('outline', 'sm', 'mt-3 w-full')}>
            View Details
          </span>
        )}
      </div>
    </article>
  )
}

export function PropertyCardSkeleton() {
  return (
    <div aria-hidden className="rounded-card bg-white p-2.5 shadow-card">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-2 px-1 pt-3">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-4 w-1/3" />
      </div>
    </div>
  )
}
