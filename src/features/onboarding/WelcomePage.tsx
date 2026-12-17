import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import one from '@/assets/images/onboarding-1.webp'
import two from '@/assets/images/house-charcoal.webp'
import three from '@/assets/images/house-grey.webp'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/cn'
import { useTitle } from '@/lib/useTitle'
import { writeJson } from '@/lib/storage'

const slides = [
  {
    title: 'Find Your Next Home Without Stress',
    body: 'Rentpadi helps you discover verified rental apartments and rooms, faster and easier.',
    img: one,
    w: 850,
    h: 1511,
    alt: 'A modern stacked house at dusk with lit windows',
  },
  {
    title: 'No More Fake Listings',
    body: 'Every property on Rentpadi is verified to help you avoid scams and wasted time.',
    img: two,
    w: 640,
    h: 800,
    alt: 'A white and charcoal two-storey house with a stone pillar',
  },
  {
    title: 'Rent Smarter, Live Better',
    body: 'Search, filter, and connect directly with trusted agents or landlords in just a few taps.',
    img: three,
    w: 736,
    h: 981,
    alt: 'A white and grey house with a brick-style top',
  },
]

export default function WelcomePage() {
  useTitle('Welcome')
  const navigate = useNavigate()
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const finish = (to: string) => {
    writeJson('rentpadi:onboarded', true)
    navigate(to)
  }
  const go = (i: number) => {
    const el = track.current
    if (!el) return
    el.scrollTo({
      left: el.clientWidth * i,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
    setIndex(i)
  }
  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-dvh bg-white lg:bg-surface lg:py-8">
      <main
        id="main"
        className="mx-auto flex min-h-dvh max-w-md flex-col bg-white lg:min-h-[820px] lg:rounded-[40px] lg:shadow-card"
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <Logo height={32} />
          <button
            type="button"
            onClick={() => finish('/home')}
            className="min-h-11 px-2 text-base font-medium text-ink hover:underline"
          >
            Skip
          </button>
        </div>
        <div
          ref={track}
          className="no-scrollbar mt-2 flex flex-1 snap-x snap-mandatory overflow-x-auto"
          aria-roledescription="carousel"
          aria-label="Welcome to Rentpadi"
        >
          {slides.map((s, i) => (
            <section
              key={s.title}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className="flex w-full shrink-0 snap-center flex-col gap-4 px-6 pb-4"
            >
              <h1 className="pt-4 text-center text-xl font-bold text-navy">{s.title}</h1>
              <p className="text-center text-muted">{s.body}</p>
              <img
                src={s.img}
                alt={s.alt}
                width={s.w}
                height={s.h}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="mx-auto mt-2 h-[min(50dvh,420px)] w-full rounded-[30px] object-cover"
              />
            </section>
          ))}
        </div>
        <div className="flex justify-center gap-2 py-3" role="tablist" aria-label="Slides">
          {slides.map((s, i) => (
            <button
              key={s.title}
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              onClick={() => go(i)}
              className="flex size-6 items-center justify-center"
            >
              <span
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-6 bg-navy' : 'w-2 bg-mist',
                )}
              />
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 px-6 pb-8">
          {index === 0 && (
            <Button size="lg" onClick={() => go(1)}>
              Continue
            </Button>
          )}
          {index === 1 && (
            <Button size="lg" onClick={() => go(2)}>
              Get Started
            </Button>
          )}
          {index === 2 && (
            <>
              <Button size="lg" onClick={() => finish('/signup')}>
                Create Account
              </Button>
              <Button size="lg" variant="outline" onClick={() => finish('/login')}>
                Login
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
