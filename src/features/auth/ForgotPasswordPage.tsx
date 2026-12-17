import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { services } from '@/services'
import { useTitle } from '@/lib/useTitle'
import { AuthTitle, DemoNote } from './shared'

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
})

export default function ForgotPasswordPage() {
  useTitle('Forgot password')
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  return (
    <>
      <Link
        to="/login"
        aria-label="Back to login"
        className="-ml-2 mb-2 flex size-11 items-center justify-center rounded-full hover:bg-black/5"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <AuthTitle sub="Enter your email and we’ll help you reset your password.">
        Forgot Password
      </AuthTitle>
      {done ? (
        <div role="status" className="space-y-4 rounded-card bg-band p-5">
          <p className="font-semibold">Check your inbox (in a real app)</p>
          <p className="text-sm text-muted">
            This is a demo, so no email was sent. Continue to see the reset screen.
          </p>
          <LinkButton to="/reset-password" className="w-full">
            Continue to reset password
          </LinkButton>
        </div>
      ) : (
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(async (v) => {
            await services.auth.requestPasswordReset(v.email)
            setDone(true)
          })}
        >
          <TextField
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
      <DemoNote />
    </>
  )
}
