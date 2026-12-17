import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { services } from '@/services'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { useToast } from '@/components/ui/Toast'
import { useRefreshSession } from '@/app/session'
import { useTitle } from '@/lib/useTitle'
import type { Gender } from '@/types'

/** Nigerian mobile numbers: 0803…, 234803… or +234803… */
export const normalisePhone = (raw: string) => {
  const digits = raw.replace(/[\s()-]/g, '')
  const m = /^(?:\+?234|0)([789][01]\d{8})$/.exec(digits)
  return m ? `+234${m[1]}` : null
}

const schema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name'),
  lastName: z.string().trim().min(1, 'Enter your last name'),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || normalisePhone(v) !== null,
      'Enter a valid Nigerian number, like +234 803 000 0000',
    ),
  gender: z.enum(['', 'female', 'male', 'prefer_not_to_say']),
  dateOfBirth: z
    .string()
    .refine(
      (v) => v === '' || (new Date(v).getTime() < Date.now() && new Date(v).getFullYear() > 1900),
      'Enter a valid date of birth',
    ),
})
type Values = z.infer<typeof schema>

export default function EditProfilePage() {
  useTitle('Edit profile')
  const toast = useToast()
  const qc = useQueryClient()
  const refresh = useRefreshSession()
  const q = useQuery({ queryKey: ['profile'], queryFn: services.profile.get })
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })
  useEffect(() => {
    if (q.data)
      reset({
        firstName: q.data.firstName,
        lastName: q.data.lastName,
        phone: q.data.phone,
        gender: q.data.gender ?? '',
        dateOfBirth: q.data.dateOfBirth ?? '',
      })
  }, [q.data, reset])
  const save = useMutation({
    mutationFn: (v: Values) =>
      services.profile.update({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        phone: v.phone ? (normalisePhone(v.phone) ?? '') : '',
        gender: (v.gender || null) as Gender | null,
        dateOfBirth: v.dateOfBirth || null,
      }),
    onSuccess: async (u) => {
      await refresh(u)
      qc.invalidateQueries({ queryKey: ['profile'] })
      toast('Profile updated')
    },
    onError: () => toast('Could not update your profile', 'error'),
  })
  return (
    <div className="container-page max-w-xl py-5 lg:py-10">
      <PageHeader title="Bio-data" back="/profile" />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <Skeleton className="h-80" />
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit((v) => save.mutate(v))}
          className="space-y-4 rounded-card bg-surface p-5"
        >
          <TextField
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <TextField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
          <TextField
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="+234 803 000 0000"
            optional
            error={errors.phone?.message}
            {...register('phone')}
          />
          <SelectField
            label="Gender"
            optional
            error={errors.gender?.message}
            {...register('gender')}
          >
            <option value="">Select</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </SelectField>
          <TextField
            label="Date of birth"
            type="date"
            autoComplete="bday"
            optional
            error={errors.dateOfBirth?.message}
            {...register('dateOfBirth')}
          />
          <Button type="submit" size="lg" loading={save.isPending} className="w-full">
            Update Profile
          </Button>
        </form>
      )}
    </div>
  )
}
