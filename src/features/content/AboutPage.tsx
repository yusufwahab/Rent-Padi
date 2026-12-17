import { Prose } from './Prose'
import { LinkButton } from '@/components/ui/Button'
import { useTitle } from '@/lib/useTitle'
import house from '@/assets/images/house-grey.webp'

export default function AboutPage() {
  useTitle('About us')
  return (
    <Prose
      title="About Rentpadi"
      lead="Rentpadi helps people in Nigeria find verified homes to rent, shortlet or buy, and talk directly to the agent or landlord."
    >
      <img
        src={house}
        alt="A white and grey house with a brick-style top"
        width={736}
        height={981}
        loading="lazy"
        className="h-72 w-full rounded-card object-cover object-[50%_35%]"
      />
      <h2 className="text-2xl font-semibold">What we do</h2>
      <p>
        House hunting should not mean fake listings, wasted trips and long chains of middlemen. On
        Rentpadi every listing is reviewed before it goes live, and you can message the agent or
        landlord directly, ask questions and book an inspection in a few taps.
      </p>
      <h2 className="text-2xl font-semibold">How it works</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Agents and landlords submit listings with photos and details.</li>
        <li>Our team checks each listing and marks it verified before it appears publicly.</li>
        <li>You browse, save homes, message the agent and request an inspection.</li>
      </ul>
      <div className="pt-2">
        <LinkButton to="/properties" size="lg">
          Browse homes
        </LinkButton>
      </div>
    </Prose>
  )
}
