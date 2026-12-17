import { useEffect } from 'react'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Rentpadi` : 'Rentpadi — Find your next home'
  }, [title])
}
