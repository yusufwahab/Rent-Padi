import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { services } from '@/services'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { PasswordField } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { useTitle } from '@/lib/useTitle'
import { passwordPairSchema } from '@/features/auth/schemas'

export default function SecurityPage() {
  useTitle('Security')
  const toast = useToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof passwordPairSchema>>({ resolver: zodResolver(passwordPairSchema) })
  return (
    <div className="container-page max-w-xl py-5 lg:py-10">
      <PageHeader title="Security" back="/profile" subtitle="Change your password." />
      <form
        noValidate
        className="space-y-4 rounded-card bg-surface p-5"
        onSubmit={handleSubmit(async (v) => {
          await services.auth.resetPassword(v.password)
          reset()
          toast('Password updated (demo: nothing was stored)')
        })}
      >
        <PasswordField
          label="New password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Update password
        </Button>
        <p className="text-sm text-muted">Demo version: passwords are never stored.</p>
      </form>
    </div>
  )
}
