import {
  Zap,
  CookingPot,
  Droplets,
  Shirt,
  Building2,
  Layers,
  Waves,
  Wifi,
  ShieldCheck,
  Check,
} from 'lucide-react'
import type { ComponentType } from 'react'

export const AMENITIES = [
  '24/7 electricity',
  'Fitted kitchen',
  'Water supply',
  'Wardrobes',
  'Balcony',
  'P.O.P ceiling',
  'Swimming pool',
  'Free Wi-Fi',
  '24/7 security',
] as const

const icons: Record<string, ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  '24/7 electricity': Zap,
  'Fitted kitchen': CookingPot,
  'Water supply': Droplets,
  Wardrobes: Shirt,
  Balcony: Building2,
  'P.O.P ceiling': Layers,
  'Swimming pool': Waves,
  'Free Wi-Fi': Wifi,
  '24/7 security': ShieldCheck,
}

export function AmenityIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Check
  return <Icon className={className} aria-hidden />
}
