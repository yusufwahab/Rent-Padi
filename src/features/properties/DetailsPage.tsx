import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  BedDouble,
  Bath,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button, LinkButton, buttonClasses } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { Img } from '@/components/ui/Img'
import { useToast } from '@/components/ui/Toast'
import { HeartButton } from '@/components/HeartButton'
import { PriceTag } from '@/components/PriceTag'
import { PropertyCard } from '@/components/PropertyCard'
import { useRequireAuth, useSession } from '@/app/session'
import { useProperty, useSimilar } from '@/lib/queries'
import { services } from '@/services'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/cn'
import { AmenityIcon } from './amenities'
import { BookInspection } from './BookInspection'
import { purposeLabel, typeLabel } from './labels'

function Gallery({ images }: { images: { id: string; src: string; alt: string }[] }) {
  const [index, setIndex] = useState(0)
  const [full, setFull] = useState(false)
  const current = images[index] ?? images[0]
  if (!current) return <div className="aspect-[4/3] rounded-card bg-band" />
  const step = (d: number) => setIndex((i) => (i + d + images.length) % images.length)
  return (
    <div>
      <button
        type="button"
        onClick={() => setFull(true)}
        aria-label="Open photo full screen"
        className="block w-full overflow-hidden rounded-b-[24px] bg-band lg:rounded-card"
      >
        <Img
          src={current.src}
          alt={current.alt}
          width={1200}
          height={800}
          loading="eager"
          className="aspect-[4/3] w-full object-cover md:aspect-[16/10] lg:aspect-[3/2]"
        />
      </button>
      {images.length > 1 && (
        <ul
          className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4 lg:px-0"
          aria-label="Photo thumbnails"
        >
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={cn(
                  'block size-16 overflow-hidden rounded-lg border-2 sm:size-20',
                  i === index ? 'border-navy' : 'border-transparent',
                )}
              >
                <Img
                  src={img.src}
                  alt=""
                  width={160}
                  height={160}
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={full}
        onOpenChange={setFull}
        title="Photo gallery"
        variant="fullscreen"
        hideTitle
      >
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <Img
            src={current.src}
            alt={current.alt}
            width={1200}
            height={800}
            loading="eager"
            className="max-h-[75dvh] w-auto max-w-full rounded-lg object-contain"
          />
          <p className="text-sm text-white/90">
            {current.alt} · {index + 1} / {images.length}
          </p>
          {images.length > 1 && (
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="flex size-12 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
              >
                <ChevronLeft aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="flex size-12 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
              >
                <ChevronRight aria-hidden />
              </button>
            </div>
          )}
        </div>
      </Dialog>
    </div>
  )
}

function DetailsSkeleton() {
  return (
    <div className="container-page space-y-4 py-6" aria-busy="true" aria-label="Loading property">
      <Skeleton className="aspect-[16/10] w-full" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

export default function DetailsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useSession()
  const requireAuth = useRequireAuth()
  const [booking, setBooking] = useState(false)
  const [starting, setStarting] = useState(false)
  const { data: p, isPending, isError, error, refetch } = useProperty(id)
  const similar = useSimilar(id)
  const agent = useQuery({
    queryKey: ['agent', p?.agentId],
    queryFn: () => services.agent.profile(p!.agentId),
    enabled: !!p,
    retry: false,
  })
  useTitle(p?.title ?? 'Property')

  useEffect(() => {
    if (p?.status === 'live') services.properties.recordView(p.id)
  }, [p?.id, p?.status])

  if (isPending) return <DetailsSkeleton />
  if (isError || !p) {
    const missing = error instanceof Error && /not available/i.test(error.message)
    return (
      <div className="container-page py-10">
        {missing ? (
          <EmptyState
            title="This property is not available"
            body="It may have been rented or removed."
            action={{ label: 'Browse homes', to: '/properties' }}
          />
        ) : (
          <ErrorState onRetry={() => refetch()} />
        )}
      </div>
    )
  }

  const own = user?.id === p.agentId
  const agentName = agent.data?.agent.displayName ?? 'Rentpadi agent'
  const phone = agent.data?.agent.publicPhone
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: p.title, url })
      else {
        await navigator.clipboard.writeText(url)
        toast('Link copied')
      }
    } catch {
      /* cancelled */
    }
  }
  const message = () =>
    requireAuth(async () => {
      setStarting(true)
      try {
        const cid = await services.messages.start(p.id)
        navigate(`/messages/${cid}`)
      } catch (e) {
        toast(e instanceof Error ? e.message : 'Could not start the conversation', 'error')
      } finally {
        setStarting(false)
      }
    })
  const canAct = p.status === 'live' && !own

  const actions = (
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
      {phone ? (
        <a href={`tel:${phone}`} className={buttonClasses('call', 'md', 'px-3')}>
          <Phone className="size-5" aria-hidden />
          Call Agent
        </a>
      ) : (
        <Button variant="call" disabled>
          <Phone className="size-5" aria-hidden />
          Call Agent
        </Button>
      )}
      <Button
        variant="message"
        onClick={message}
        loading={starting}
        disabled={!canAct}
        className="px-3"
      >
        <MessageCircle className="size-5" aria-hidden />
        Message
      </Button>
      <Button
        onClick={() => requireAuth(() => setBooking(true))}
        disabled={!canAct}
        className="px-3"
      >
        <CalendarCheck className="size-5" aria-hidden />
        <span>
          Book<span className="hidden sm:inline"> inspection</span>
        </span>
      </Button>
    </div>
  )

  return (
    <div className="pb-28 lg:pb-12">
      <div className="container-page lg:pt-8">
        <div className="lg:grid lg:grid-cols-[1fr_360px] lg:gap-10">
          <div className="space-y-8">
            <div className="relative -mx-4 md:-mx-8 lg:mx-0">
              <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between md:inset-x-8 lg:hidden">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="flex size-11 items-center justify-center rounded-full bg-white/95 shadow"
                >
                  <ArrowLeft className="size-5" aria-hidden />
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={share}
                    aria-label="Share"
                    className="flex size-11 items-center justify-center rounded-full bg-white/95 shadow"
                  >
                    <Share2 className="size-5" aria-hidden />
                  </button>
                  <HeartButton propertyId={p.id} large />
                </div>
              </div>
              <Gallery images={p.images} />
            </div>
            <section>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <PriceTag price={p.price} period={p.pricePeriod} large />
                  <h1 className="mt-1 text-xl font-bold text-navy lg:text-3xl">{p.title}</h1>
                </div>
                <div className="hidden gap-2 lg:flex">
                  <button
                    type="button"
                    onClick={share}
                    aria-label="Share"
                    className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-band"
                  >
                    <Share2 className="size-5" aria-hidden />
                  </button>
                  <HeartButton
                    propertyId={p.id}
                    large
                    className="border border-border shadow-none"
                  />
                </div>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-muted">
                <MapPin className="size-4" aria-hidden />
                {p.address}, {p.area}, {p.city}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2 text-sm">
                <li className="rounded-full bg-band px-3 py-1.5">{purposeLabel[p.purpose]}</li>
                <li className="rounded-full bg-band px-3 py-1.5">{typeLabel[p.type]}</li>
                <li className="flex items-center gap-1.5 rounded-full bg-band px-3 py-1.5">
                  <BedDouble className="size-4" aria-hidden />
                  {p.bedrooms} beds
                </li>
                <li className="flex items-center gap-1.5 rounded-full bg-band px-3 py-1.5">
                  <Bath className="size-4" aria-hidden />
                  {p.bathrooms} baths
                </li>
                {p.status !== 'live' && (
                  <li className="rounded-full bg-ink px-3 py-1.5 capitalize text-white">
                    {p.status}
                  </li>
                )}
              </ul>
              {p.status === 'rejected' && p.rejectionReason && (
                <p role="note" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-danger">
                  Review feedback: {p.rejectionReason}
                </p>
              )}
            </section>

            <section aria-labelledby="desc-h">
              <h2 id="desc-h" className="mb-2 text-base font-semibold lg:text-xl">
                Description
              </h2>
              <p className="whitespace-pre-line text-ink">{p.description}</p>
            </section>

            <section aria-labelledby="feat-h">
              <h2 id="feat-h" className="mb-3 text-base font-semibold lg:text-xl">
                Key features
              </h2>
              {p.amenities.length === 0 ? (
                <p className="text-muted">No features listed.</p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {p.amenities.map((a) => (
                    <li
                      key={a}
                      className="flex min-h-11 items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 text-sm shadow-card"
                    >
                      <AmenityIcon name={a} className="size-5 shrink-0 text-navy" />
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="agent-h" className="lg:hidden">
              <h2 id="agent-h" className="mb-3 text-base font-semibold">
                Listed by
              </h2>
              <AgentCard id={p.agentId} name={agentName} title={agent.data?.agent.title} />
            </section>
          </div>

          <aside className="hidden lg:block" aria-label="Contact the agent">
            <div className="sticky top-24 space-y-5 rounded-card border border-border bg-white p-6 shadow-card">
              <AgentCard id={p.agentId} name={agentName} title={agent.data?.agent.title} flat />
              {own ? (
                <p className="rounded-lg bg-band p-3 text-sm">
                  This is your listing.{' '}
                  <Link className="font-semibold underline" to={`/agent/listings/${p.id}/edit`}>
                    Edit it
                  </Link>
                </p>
              ) : (
                actions
              )}
            </div>
          </aside>
        </div>

        {similar.data && similar.data.length > 0 && (
          <section className="mt-12" aria-labelledby="sim-h">
            <h2 id="sim-h" className="mb-4 text-base font-semibold lg:text-2xl">
              Similar homes
            </h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-6">
              {similar.data.map((s) => (
                <li key={s.id} className="flex">
                  <PropertyCard property={s} className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {!own && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-white p-3 lg:hidden">
          {actions}
        </div>
      )}
      {own && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-white p-3 lg:hidden">
          <LinkButton to={`/agent/listings/${p.id}/edit`} className="w-full">
            Edit this listing
          </LinkButton>
        </div>
      )}
      <BookInspection propertyId={p.id} open={booking} onOpenChange={setBooking} />
    </div>
  )
}

function AgentCard({
  id,
  name,
  title,
  flat,
}: {
  id: string
  name: string
  title?: string
  flat?: boolean
}) {
  return (
    <div
      className={cn('flex items-center gap-3', !flat && 'rounded-card bg-white p-4 shadow-card')}
    >
      <Avatar name={name} size={52} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{name}</p>
        <p className="truncate text-sm text-muted">{title ?? 'Agent'}</p>
      </div>
      <Link
        to={`/agents/${id}`}
        className="flex min-h-11 items-center px-2 text-sm font-semibold text-message underline"
      >
        View Profile
      </Link>
    </div>
  )
}
