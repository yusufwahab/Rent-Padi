import { Prose, Placeholder } from './Prose'
import { useTitle } from '@/lib/useTitle'

export default function PrivacyPage() {
  useTitle('Privacy Policy')
  return (
    <Prose title="Privacy Policy">
      <Placeholder>
        Add your Privacy Policy here. This page intentionally contains no legal text.
      </Placeholder>
      <p>
        In this demo, everything you enter stays in your own browser. Nothing is sent to a server.
      </p>
    </Prose>
  )
}
