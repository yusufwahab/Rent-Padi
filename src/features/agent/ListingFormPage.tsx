import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Star, Trash2, Upload } from 'lucide-react'
import { services, type ListingInput } from '@/services'
import type { Property, PropertyImage } from '@/types'
import { PageHeader } from '@/components/PageHeader'
import { PriceTag } from '@/components/PriceTag'
import { Button } from '@/components/ui/Button'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { Img } from '@/components/ui/Img'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { useToast } from '@/components/ui/Toast'
import { AMENITIES, AmenityIcon } from '@/features/properties/amenities'
import { purposeLabel, typeLabel } from '@/features/properties/labels'
import { validatePhoto } from '@/lib/photos'
import { cn } from '@/lib/cn'
import { useTitle } from '@/lib/useTitle'

const schema = z.object({
  title: z.string().trim().min(5, 'Give the listing a title (at least 5 characters)').max(80),
  description: z.string().trim().min(30, 'Describe the home in at least 30 characters').max(2000),
  purpose: z.enum(['rent', 'shortlet', 'sale']),
  type: z.enum(['flat', 'house', 'duplex', 'room']),
  address: z.string().trim().min(3, 'Enter the street address'),
  area: z.string().trim().min(2, 'Enter the area, like Ikeja or Lekki'),
  city: z.string().trim().min(2, 'Enter the city'),
  price: z.coerce
    .number({ error: 'Enter a price' })
    .int('Use whole naira')
    .min(1, 'Enter a price greater than zero'),
  pricePeriod: z.enum(['year', 'month', 'night']),
  bedrooms: z.coerce.number({ error: 'Enter the number of bedrooms' }).int().min(0).max(30),
  bathrooms: z.coerce.number({ error: 'Enter the number of bathrooms' }).int().min(0).max(30),
  amenities: z.array(z.string()),
})
type Values = z.input<typeof schema>
type Parsed = z.output<typeof schema>

const steps = [
  { key: 'basics', label: 'Basics', fields: ['title', 'description', 'purpose', 'type'] },
  { key: 'location', label: 'Location', fields: ['address', 'area', 'city'] },
  { key: 'price', label: 'Price', fields: ['price', 'pricePeriod', 'bedrooms', 'bathrooms'] },
  { key: 'features', label: 'Features', fields: ['amenities'] },
  { key: 'photos', label: 'Photos', fields: [] },
  { key: 'preview', label: 'Preview', fields: [] },
] as const

export default function ListingFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  useTitle(id ? 'Edit listing' : 'New listing')
  const existing = useQuery({
    queryKey: ['agent', 'listing', id],
    queryFn: () => services.agent.myListing(id!),
    enabled: Boolean(id),
    retry: false,
  })
  if (id && existing.isError)
    return (
      <div className="container-page py-10">
        <ErrorState
          message="We couldn’t find this listing."
          onRetry={() => navigate('/agent/listings')}
        />
      </div>
    )
  if (id && existing.isPending)
    return (
      <div className="container-page py-8">
        <Skeleton className="h-96" />
      </div>
    )
  return <ListingForm key={id ?? 'new'} id={id} existing={existing.data} />
}

function ListingForm({ id, existing }: { id?: string; existing?: Property }) {
  const editing = Boolean(id)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [images, setImages] = useState<PropertyImage[]>(existing?.images ?? [])
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const form = useForm<Values, unknown, Parsed>({
    resolver: zodResolver(schema),
    defaultValues: existing
      ? {
          title: existing.title,
          description: existing.description,
          purpose: existing.purpose,
          type: existing.type,
          address: existing.address,
          area: existing.area,
          city: existing.city,
          price: existing.price,
          pricePeriod: existing.pricePeriod ?? 'year',
          bedrooms: existing.bedrooms,
          bathrooms: existing.bathrooms,
          amenities: existing.amenities,
        }
      : {
          title: '',
          description: '',
          purpose: 'rent',
          type: 'flat',
          address: '',
          area: '',
          city: 'Lagos',
          price: '' as unknown as number,
          pricePeriod: 'year',
          bedrooms: 1,
          bathrooms: 1,
          amenities: [],
        },
  })
  const {
    register,
    trigger,
    getValues,
    control,
    setValue,
    formState: { errors },
  } = form
  const purpose = useWatch({ control, name: 'purpose' })

  const save = useMutation({
    mutationFn: ({ submit }: { submit: boolean }) => {
      const v = schema.parse(getValues())
      const input: ListingInput = {
        id,
        ...v,
        pricePeriod: v.purpose === 'sale' ? null : v.pricePeriod,
        images,
      }
      return services.agent.saveListing(input, submit)
    },
    onSuccess: (p: Property, { submit }) => {
      qc.invalidateQueries({ queryKey: ['agent'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
      toast(submit ? 'Submitted for review' : 'Draft saved')
      navigate('/agent/listings')
      return p
    },
    onError: (e) => toast(e instanceof Error ? e.message : 'Could not save the listing', 'error'),
  })

  const next = async () => {
    const fields = steps[step]!.fields as unknown as (keyof Values)[]
    if (fields.length && !(await trigger(fields))) return
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }
  const saveDraft = async () => {
    if (!(await trigger(['title']))) return setStep(0)
    // A draft can be incomplete, so fill in safe fallbacks that still satisfy the schema.
    const raw = getValues()
    const ok = schema.safeParse(raw).success
    if (!ok) {
      toast('Complete the required fields on each step to save.', 'error')
      return
    }
    save.mutate({ submit: false })
  }
  const submit = async () => {
    const ok = await trigger()
    if (!ok)
      return setStep(
        steps.findIndex((s) => (s.fields as readonly string[]).some((f) => f in errors)) || 0,
      )
    if (images.length === 0) {
      setStep(4)
      setPhotoError('Add at least one photo before submitting.')
      return
    }
    save.mutate({ submit: true })
  }

  const addFiles = async (list: FileList | null) => {
    if (!list) return
    setPhotoError(null)
    setUploading(true)
    const added: PropertyImage[] = []
    for (const f of Array.from(list)) {
      const err = validatePhoto(f)
      if (err) {
        setPhotoError(`${f.name}: ${err}`)
        continue
      }
      try {
        const src = await services.media.upload(f)
        added.push({
          id: crypto.randomUUID(),
          src,
          alt: f.name.replace(/\.[^.]+$/, '') || 'Property photo',
          position: 0,
          isCover: false,
        })
      } catch {
        setPhotoError(`${f.name}: could not be saved`)
      }
    }
    setImages((cur) => {
      const all = [...cur, ...added]
      if (all.length && !all.some((i) => i.isCover)) all[0] = { ...all[0]!, isCover: true }
      return all
    })
    setUploading(false)
  }
  const move = (i: number, d: number) =>
    setImages((cur) => {
      const a = [...cur]
      const j = i + d
      if (j < 0 || j >= a.length) return cur
      ;[a[i], a[j]] = [a[j]!, a[i]!]
      return a
    })
  const cover = (i: number) => setImages((cur) => cur.map((x, k) => ({ ...x, isCover: k === i })))
  const drop = (i: number) =>
    setImages((cur) => {
      const a = cur.filter((_, k) => k !== i)
      if (a.length && !a.some((x) => x.isCover)) a[0] = { ...a[0]!, isCover: true }
      return a
    })

  const v = useWatch({ control }) as Values
  const amen = v.amenities ?? []
  return (
    <div className="container-page max-w-2xl py-5 lg:py-10">
      <PageHeader title={editing ? 'Edit listing' : 'New listing'} back="/agent/listings" />
      {existing?.status === 'live' && (
        <p role="note" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          This listing is live. Changing the title, price, location, size or photos sends it back
          for review.
        </p>
      )}
      <ol className="mb-6 flex gap-1.5" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s.key} className="flex-1" aria-current={i === step ? 'step' : undefined}>
            <div className={cn('h-1.5 rounded-full', i <= step ? 'bg-navy' : 'bg-mist')} />
            <p
              className={cn(
                'mt-1 hidden text-xs sm:block',
                i === step ? 'font-semibold text-navy' : 'text-muted',
              )}
            >
              {s.label}
            </p>
          </li>
        ))}
      </ol>
      <p className="mb-4 text-sm font-medium text-muted sm:hidden">
        Step {step + 1} of {steps.length}: {steps[step]!.label}
      </p>

      <form
        noValidate
        onSubmit={(e) => e.preventDefault()}
        className="space-y-4 rounded-card bg-white p-5 shadow-card"
      >
        {step === 0 && (
          <>
            <TextField
              label="Title"
              placeholder="e.g. 3 bedroom flat"
              error={errors.title?.message}
              {...register('title')}
            />
            <SelectField label="Listing for" {...register('purpose')}>
              {Object.entries(purposeLabel).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </SelectField>
            <SelectField label="Property type" {...register('type')}>
              {Object.entries(typeLabel).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </SelectField>
            <TextAreaField
              label="Description"
              hint="Tell renters what makes the home special."
              error={errors.description?.message}
              {...register('description')}
            />
          </>
        )}
        {step === 1 && (
          <>
            <TextField
              label="Street address"
              error={errors.address?.message}
              {...register('address')}
            />
            <TextField
              label="Area"
              placeholder="e.g. Ikeja"
              error={errors.area?.message}
              {...register('area')}
            />
            <TextField label="City" error={errors.city?.message} {...register('city')} />
          </>
        )}
        {step === 2 && (
          <>
            <TextField
              label="Price (₦)"
              type="number"
              inputMode="numeric"
              min={1}
              error={errors.price?.message}
              {...register('price')}
            />
            {purpose !== 'sale' && (
              <SelectField label="Price period" {...register('pricePeriod')}>
                <option value="year">per year</option>
                <option value="month">per month</option>
                <option value="night">per night</option>
              </SelectField>
            )}
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Bedrooms"
                type="number"
                min={0}
                error={errors.bedrooms?.message}
                {...register('bedrooms')}
              />
              <TextField
                label="Bathrooms"
                type="number"
                min={0}
                error={errors.bathrooms?.message}
                {...register('bathrooms')}
              />
            </div>
          </>
        )}
        {step === 3 && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">What does the home include?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {AMENITIES.map((a) => {
                const on = amen.includes(a)
                return (
                  <label
                    key={a}
                    className={cn(
                      'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-3 text-sm',
                      on ? 'border-navy bg-navy/5' : 'border-border',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="size-5 accent-navy"
                      checked={on}
                      onChange={() =>
                        setValue('amenities', on ? amen.filter((x) => x !== a) : [...amen, a], {
                          shouldDirty: true,
                        })
                      }
                    />
                    <AmenityIcon name={a} className="size-5 text-navy" />
                    {a}
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}
        {step === 4 && (
          <div>
            <h2 className="mb-1 text-base font-semibold">Photos</h2>
            <p className="mb-3 text-sm text-muted">
              JPEG, PNG or WebP, up to 5 MB each. The cover photo is shown first.
            </p>
            <input
              ref={file}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label="Upload photos"
              tabIndex={-1}
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
            <Button variant="outline" onClick={() => file.current?.click()} loading={uploading}>
              <Upload className="size-5" aria-hidden />
              Add photos
            </Button>
            {photoError && (
              <p role="alert" className="mt-2 text-sm text-danger">
                {photoError}
              </p>
            )}
            {images.length === 0 ? (
              <p className="mt-4 rounded-lg bg-band p-4 text-sm">
                No photos yet. Add at least one to submit.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {images.map((img, i) => (
                  <li key={img.id} className="overflow-hidden rounded-lg border border-border">
                    <div className="relative">
                      <Img
                        src={img.src}
                        alt={img.alt}
                        width={400}
                        height={260}
                        className="aspect-[3/2] w-full object-cover"
                      />
                      {img.isCover && (
                        <span className="absolute left-2 top-2 rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white">
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 p-1.5">
                      <button
                        type="button"
                        onClick={() => cover(i)}
                        disabled={img.isCover}
                        aria-label={`Make photo ${i + 1} the cover`}
                        className="flex min-h-11 items-center gap-1 rounded-lg px-2.5 text-sm hover:bg-band disabled:opacity-40"
                      >
                        <Star className="size-4" aria-hidden />
                        Cover
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, -1)}
                        disabled={i === 0}
                        aria-label={`Move photo ${i + 1} earlier`}
                        className="flex size-11 items-center justify-center rounded-lg hover:bg-band disabled:opacity-40"
                      >
                        <ArrowUp className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, 1)}
                        disabled={i === images.length - 1}
                        aria-label={`Move photo ${i + 1} later`}
                        className="flex size-11 items-center justify-center rounded-lg hover:bg-band disabled:opacity-40"
                      >
                        <ArrowDown className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => drop(i)}
                        aria-label={`Remove photo ${i + 1}`}
                        className="ml-auto flex size-11 items-center justify-center rounded-lg text-danger hover:bg-red-50"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {step === 5 && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Preview</h2>
            {images[0] && (
              <Img
                src={(images.find((i) => i.isCover) ?? images[0]).src}
                alt="Cover photo"
                width={800}
                height={500}
                className="aspect-[16/10] w-full rounded-card object-cover"
              />
            )}
            <PriceTag
              price={Number(v.price) || 0}
              period={v.purpose === 'sale' ? null : (v.pricePeriod ?? 'year')}
              large
            />
            <h3 className="text-xl font-bold text-navy">{v.title}</h3>
            <p className="text-muted">
              {v.address}, {v.area}, {v.city}
            </p>
            <p className="text-sm">
              {purposeLabel[v.purpose]} · {typeLabel[v.type]} · {String(v.bedrooms)} bed ·{' '}
              {String(v.bathrooms)} bath · {images.length}{' '}
              {images.length === 1 ? 'photo' : 'photos'}
            </p>
            <p className="whitespace-pre-line">{v.description}</p>
            {amen.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {amen.map((a) => (
                  <li key={a} className="rounded-full bg-band px-3 py-1 text-sm">
                    {a}
                  </li>
                ))}
              </ul>
            )}
            {photoError && (
              <p role="alert" className="text-sm text-danger">
                {photoError}
              </p>
            )}
            <p className="rounded-lg bg-band p-3 text-sm">
              After you submit, an admin reviews the listing. It appears in search once approved.
            </p>
          </div>
        )}
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={saveDraft}
          loading={save.isPending && save.variables?.submit === false}
        >
          Save draft
        </Button>
        <div className="ml-auto">
          {step < steps.length - 1 ? (
            <Button onClick={next}>Next</Button>
          ) : (
            <Button onClick={submit} loading={save.isPending && save.variables?.submit === true}>
              Submit for review
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
