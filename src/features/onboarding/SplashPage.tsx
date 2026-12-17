import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '@/assets/images/logo-on-navy.webp'
import { readJson } from '@/lib/storage'
import { useTitle } from '@/lib/useTitle'

/** Navy splash from the design. Goes to onboarding the first time, then straight to Home. */
export default function SplashPage() {
  useTitle('')
  const navigate = useNavigate()
  useEffect(() => {
    const done = readJson<boolean>('rentpadi:onboarded') === true
    const t = setTimeout(() => navigate(done ? '/home' : '/welcome', { replace: true }), 1600)
    return () => clearTimeout(t)
  }, [navigate])
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-navy">
      <img
        src={logo}
        alt="Rentpadi Real Estate"
        width={280}
        height={112}
        fetchPriority="high"
        className="w-[240px] md:w-[320px]"
      />
    </main>
  )
}
