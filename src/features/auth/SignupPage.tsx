import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { PasswordField, TextField } from '@/components/ui/Field'
import { services } from '@/services'
import { useRefreshSession } from '@/app/session'
import { safeRedirect } from '@/lib/safeRedirect'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/cn'
import { AuthTitle, DemoNote } from './shared'

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name'),
    email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
    password: z.string().min(8, 'Use at least 8 characters'),
    confirm: z.string().min(1, 'Confirm your password'),
    role: z.enum(['renter', 'agent']),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
type Values = z.infer<typeof schema>

export default function SignupPage() {
  useTitle('Create account')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const refresh = useRefreshSession()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { role: 'renter' } })
  const role = useWatch({ control, name: 'role' })

  return (
    <>
      <AuthTitle>Create Account</AuthTitle>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (v) => {
          setFormError(null)
          try {
            const user = await services.auth.signup({
              name: v.name,
              email: v.email,
              password: v.password,
              role: v.role,
            })
            await refresh(user)
            navigate(safeRedirect(params.get('redirect')), { replace: true })
          } catch (e) {
            setFormError(e instanceof Error ? e.message : 'Something went wrong')
          }
        })}
      >
        <fieldset className="grid gap-2">
          <legend className="mb-1.5 text-sm font-medium">I’m signing up as</legend>
          {(
            [
              ['renter', 'I’m looking for a home'],
              ['agent', 'I’m an agent or landlord'],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-4 text-sm',
                role === value ? 'border-navy bg-navy/5 font-medium' : 'border-border',
              )}
            >
              <input
                type="radio"
                value={value}
                className="size-4 accent-navy"
                {...register('role')}
              />
              {label}
            </label>
          ))}
          {role === 'agent' && (
            <p className="text-sm text-muted">
              An admin reviews agent requests. Until you are approved you can use Rentpadi like a
              renter.
            </p>
          )}
        </fieldset>
        <TextField
          label="Name"
          autoComplete="name"
          placeholder="Enter your name"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          placeholder="Enter your password"
          hint="At least 8 characters. Your password is never stored."
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Confirm your password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Sign up
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-message underline">
          Login
        </Link>
      </p>
      <DemoNote />
    </>
  )
}
