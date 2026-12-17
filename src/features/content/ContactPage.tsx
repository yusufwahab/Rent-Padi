import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Prose } from './Prose'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { site } from '@/config/site'
import { useTitle } from '@/lib/useTitle'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  email: z.string().trim().email('Enter a valid email address'),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters)'),
})
type Values = z.infer<typeof schema>

export default function ContactPage() {
  useTitle('Contact us')
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })
  const { phone, email, address } = site.contact
  return (
    <Prose
      title="Contact us"
      lead="Questions, feedback or want a free consultation? Send us a note."
    >
      {(phone || email || address) && (
        <ul className="space-y-1 text-muted">
          {phone && (
            <li>
              Phone:{' '}
              <a className="text-navy underline" href={`tel:${phone.replace(/\s/g, '')}`}>
                {phone}
              </a>
            </li>
          )}
          {email && (
            <li>
              Email:{' '}
              <a className="text-navy underline" href={`mailto:${email}`}>
                {email}
              </a>
            </li>
          )}
          {address && <li>{address}</li>}
        </ul>
      )}
      {sent ? (
        <div role="status" className="rounded-card bg-band p-6">
          <h2 className="text-xl font-semibold">Thanks, your message is noted</h2>
          <p className="mt-1 text-muted">
            This is a demo, so nothing was actually sent. A real inbox will be connected later.
          </p>
          <Button className="mt-4" variant="outline" onClick={() => setSent(false)}>
            Send another
          </Button>
        </div>
      ) : (
        <form
          noValidate
          className="space-y-4 rounded-card border border-border bg-white p-5"
          onSubmit={handleSubmit(async () => {
            await new Promise((r) => setTimeout(r, 300))
            reset()
            setSent(true)
          })}
        >
          <TextField
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <TextAreaField label="Message" error={errors.message?.message} {...register('message')} />
          <Button type="submit" loading={isSubmitting} size="lg" className="w-full sm:w-auto">
            Send message
          </Button>
        </form>
      )}
    </Prose>
  )
}
