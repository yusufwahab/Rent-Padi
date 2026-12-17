import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

type Variant =
  'primary' | 'outline' | 'ghost' | 'call' | 'message' | 'danger' | 'light' | 'outline-light'
type Size = 'md' | 'lg' | 'sm'

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-white hover:bg-navy-700 border border-navy',
  outline: 'bg-white text-navy border border-navy hover:bg-navy/5',
  ghost: 'bg-transparent text-navy hover:bg-navy/5 border border-transparent',
  call: 'bg-call-dark text-white hover:bg-call-dark/90 border border-call-dark',
  message: 'bg-message text-white hover:bg-message/90 border border-message',
  danger: 'bg-danger text-white hover:bg-danger/90 border border-danger',
  light: 'bg-white text-navy hover:bg-white/90 border border-white',
  'outline-light': 'bg-transparent text-white border border-white hover:bg-white/10',
}
const sizes: Record<Size, string> = {
  sm: 'min-h-11 px-4 text-sm',
  md: 'min-h-11 px-5 text-base',
  lg: 'min-h-12 px-7 text-base',
}

export function buttonClasses(
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
  pill = true,
) {
  return cn(
    'inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    pill ? 'rounded-full' : 'rounded-lg',
    variants[variant],
    sizes[size],
    className,
  )
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  pill?: boolean
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant, size, loading, pill, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={buttonClasses(variant, size, className, pill)}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
})

interface LinkButtonProps extends LinkProps {
  variant?: Variant
  size?: Size
  pill?: boolean
}

export function LinkButton({ variant, size, pill, className, ...rest }: LinkButtonProps) {
  return <Link className={buttonClasses(variant, size, className, pill)} {...rest} />
}
