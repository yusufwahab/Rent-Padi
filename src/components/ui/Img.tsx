import { useEffect, useState, type ImgHTMLAttributes } from 'react'
import { services } from '@/services'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
  src: string
  alt: string
  width: number
  height: number
}

/** Image that also understands `idb:` references to photos uploaded in the browser. */
export function Img({ src, alt, width, height, loading = 'lazy', ...rest }: Props) {
  const isIdb = src.startsWith('idb:')
  const [loaded, setLoaded] = useState<{ src: string; url: string | null } | null>(null)
  useEffect(() => {
    if (!isIdb) return
    let url: string | null = null
    let alive = true
    services.media.resolve(src).then((u) => {
      url = u
      if (alive) setLoaded({ src, url: u })
    })
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [src, isIdb])
  const resolved = isIdb ? (loaded?.src === src ? loaded.url : null) : src
  if (!resolved)
    return (
      <div
        role="img"
        aria-label={alt}
        className="skeleton"
        style={{ aspectRatio: `${width}/${height}`, width: '100%' }}
      />
    )
  return (
    <img
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      {...rest}
    />
  )
}
