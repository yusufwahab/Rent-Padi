import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { PasswordField, TextField } from '@/components/ui/Field'
import { services } from '@/services'
import { useRefreshSession } from '@/app/session'
import { safeRedirect } from '@/lib/safeRedirect'
import { useTitle } from '@/lib/useTitle'
import { AuthTitle, DemoNote } from './shared'

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
type Values = z.infer<typeof schema>

export default function LoginPage() {
  useTitle('Login')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const refresh = useRefreshSession()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  return (
    <>
      <AuthTitle>Login</AuthTitle>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (v) => {
          setFormError(null)
          try {
            const user = await services.auth.login(v.email, v.password)
            await refresh(user)
            navigate(
              safeRedirect(params.get('redirect'), user.role === 'admin' ? '/admin' : '/home'),
              { replace: true },
            )
          } catch (e) {
            setFormError(e instanceof Error ? e.message : 'Something went wrong')
          }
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
        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message ?? formError ?? undefined}
          {...register('password')}
        />
        <Link
          to="/forgot-password"
          className="-mt-2 self-end py-2 text-sm font-semibold text-message underline"
        >
          Forgot Password?
        </Link>
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Login
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Don’t have an account?{' '}
        <Link
          to={`/signup${params.get('redirect') ? `?redirect=${encodeURIComponent(params.get('redirect') ?? '')}` : ''}`}
          className="font-semibold text-message underline"
        >
          Sign up
        </Link>
      </p>
      <DemoNote />
    </>
  )
}
