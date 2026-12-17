import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Shared {
  label: string
  error?: string
  hint?: string
  optional?: boolean
}

const inputBase =
  'block w-full min-h-[46px] rounded-lg border-[1.5px] bg-white px-4 py-3 text-base text-ink placeholder:text-muted/80 focus:border-navy focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-navy/30'

function Wrapper({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: Shared & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

export const TextField = forwardRef<
  HTMLInputElement,
  Shared & InputHTMLAttributes<HTMLInputElement>
>(function TextField({ label, error, hint, optional, className, id: idProp, ...rest }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(inputBase, error ? 'border-danger' : 'border-border', className)}
        {...rest}
      />
    </Wrapper>
  )
})

export const PasswordField = forwardRef<
  HTMLInputElement,
  Shared & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>
>(function PasswordField({ label, error, hint, className, id: idProp, ...rest }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  const [show, setShow] = useState(false)
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(inputBase, 'pr-12', error ? 'border-danger' : 'border-border', className)}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
        >
          {show ? (
            <EyeOff className="size-5" aria-hidden />
          ) : (
            <Eye className="size-5" aria-hidden />
          )}
        </button>
      </div>
    </Wrapper>
  )
})

export const SelectField = forwardRef<
  HTMLSelectElement,
  Shared & SelectHTMLAttributes<HTMLSelectElement>
>(function SelectField(
  { label, error, hint, optional, className, id: idProp, children, ...rest },
  ref,
) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <select
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(
          inputBase,
          'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23566176%27 stroke-width=%272%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10',
          error ? 'border-danger' : 'border-border',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
    </Wrapper>
  )
})

export const TextAreaField = forwardRef<
  HTMLTextAreaElement,
  Shared & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextAreaField({ label, error, hint, optional, className, id: idProp, ...rest }, ref) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} optional={optional}>
      <textarea
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(
          inputBase,
          'min-h-28 resize-y',
          error ? 'border-danger' : 'border-border',
          className,
        )}
        {...rest}
      />
    </Wrapper>
  )
})
