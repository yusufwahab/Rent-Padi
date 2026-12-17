import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function PageHeader({
  title,
  back,
  action,
  subtitle,
}: {
  title: string
  back?: boolean | string
  action?: ReactNode
  subtitle?: string
}) {
  const navigate = useNavigate()
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        {back && (
          <button
            type="button"
            onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
            aria-label="Go back"
            className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-black/5 lg:hidden"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-navy lg:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
