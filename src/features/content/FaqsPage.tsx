import { ChevronDown } from 'lucide-react'
import { Prose } from './Prose'
import { useTitle } from '@/lib/useTitle'

const faqs = [
  [
    'Is Rentpadi free to use?',
    'Yes. Browsing, saving homes, messaging agents and requesting inspections are free.',
  ],
  [
    'How do I know a listing is real?',
    'Only listings approved by our review team appear publicly. If something looks wrong, tell us on the Contact page.',
  ],
  [
    'Can I pay for a home on Rentpadi?',
    'Not yet. Payments are not available, so arrange payment directly and only after you have inspected the home.',
  ],
  [
    'How do I book an inspection?',
    'Open a property, choose Book inspection, pick a date and time, and send the request. The agent can accept, decline or suggest a new time.',
  ],
  [
    'I am an agent or landlord. How do I list a home?',
    'Create an account and choose “I’m an agent or landlord”. Once an admin approves your request you can create listings.',
  ],
  [
    'Is this the real Rentpadi service?',
    'This is a demo version. Data is stored only in your browser and nothing is sent to a server.',
  ],
]

export default function FaqsPage() {
  useTitle('FAQs')
  return (
    <Prose title="FAQs">
      <div className="divide-y divide-border rounded-card border border-border bg-white">
        {faqs.map(([q, a]) => (
          <details key={q} className="group p-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {q}
              <ChevronDown
                className="size-5 shrink-0 transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <p className="mt-2 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </Prose>
  )
}
