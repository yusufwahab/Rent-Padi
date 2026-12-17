import { EmptyState } from '@/components/ui/States'
import { useTitle } from '@/lib/useTitle'

export default function NotFoundPage() {
  useTitle('Page not found')
  return (
    <div className="container-page py-16">
      <EmptyState
        title="Page not found"
        body="The page you are looking for does not exist or has moved."
        action={{ label: 'Go to home', to: '/home' }}
      />
    </div>
  )
}
