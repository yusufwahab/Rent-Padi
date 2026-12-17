import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { services } from '@/services'

const schema = z
  .object({
    date: z.string().min(1, 'Choose a date'),
    time: z.string().min(1, 'Choose a time'),
    mode: z.enum(['physical', 'virtual']),
    note: z.string().max(300, 'Keep the note under 300 characters').optional(),
  })
  .refine((v) => !v.date || !v.time || new Date(`${v.date}T${v.time}`).getTime() > Date.now(), {
    path: ['time'],
    message: 'Choose a time in the future',
  })
type Values = z.infer<typeof schema>

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function BookInspection({
  propertyId,
  open,
  onOpenChange,
}: {
  propertyId: string
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const toast = useToast()
  const qc = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { mode: 'physical', note: '' },
  })
  const book = useMutation({
    mutationFn: (v: Values) =>
      services.inspections.request({
        propertyId,
        scheduledAt: new Date(`${v.date}T${v.time}`).toISOString(),
        mode: v.mode,
        note: v.note ?? '',
      }),
    onSuccess: () => {
      toast('Inspection requested. The agent will respond soon.')
      qc.invalidateQueries({ queryKey: ['inspections'] })
      reset()
      onOpenChange(false)
    },
    onError: (e) => toast(e instanceof Error ? e.message : 'Could not send request', 'error'),
  })
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Book an inspection"
      description="Pick a time that suits you. The agent can accept, decline or suggest another time."
    >
      <form noValidate onSubmit={handleSubmit((v) => book.mutate(v))} className="space-y-4 pb-2">
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Date"
            type="date"
            min={today()}
            error={errors.date?.message}
            {...register('date')}
          />
          <TextField label="Time" type="time" error={errors.time?.message} {...register('time')} />
        </div>
        <SelectField label="Type of inspection" {...register('mode')}>
          <option value="physical">Physical (visit in person)</option>
          <option value="virtual">Virtual (video call)</option>
        </SelectField>
        <TextAreaField
          label="Note to the agent"
          optional
          error={errors.note?.message}
          {...register('note')}
        />
        <Button type="submit" size="lg" loading={book.isPending} className="w-full">
          Request inspection
        </Button>
      </form>
    </Dialog>
  )
}
