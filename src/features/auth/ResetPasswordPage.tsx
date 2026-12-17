import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { passwordPairSchema } from './schemas'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { services } from '@/services'
import { useTitle } from '@/lib/useTitle'
import { AuthTitle, DemoNote } from './shared'

export default function ResetPasswordPage() {
  useTitle('Create new password')
  const navigate = useNavigate()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof passwordPairSchema>>({ resolver: zodResolver(passwordPairSchema) })
  return (
    <>
      <Link
        to="/forgot-password"
        aria-label="Back"
        className="-ml-2 mb-2 flex size-11 items-center justify-center rounded-full hover:bg-black/5"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </Link>
      <AuthTitle sub="Please enter and confirm your new password. You will need to login after you reset.">
        Create New Password
      </AuthTitle>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(async (v) => {
          await services.auth.resetPassword(v.password)
          toast('Password reset (demo: nothing was saved)')
          navigate('/login')
        })}
      >
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="Must contain at least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label="Confirm Password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
          Reset Password
        </Button>
      </form>
      <DemoNote />
    </>
  )
}
