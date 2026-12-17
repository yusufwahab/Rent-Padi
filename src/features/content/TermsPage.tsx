import { Prose, Placeholder } from './Prose'
import { useTitle } from '@/lib/useTitle'

export default function TermsPage() {
  useTitle('Terms of Service')
  return (
    <Prose title="Terms of Service">
      <Placeholder>
        Add your Terms of Service here. This page intentionally contains no legal text.
      </Placeholder>
    </Prose>
  )
}
