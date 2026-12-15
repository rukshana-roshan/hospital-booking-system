import { useState, type ImgHTMLAttributes } from 'react'
import { Cross } from 'lucide-react'
import clsx from 'clsx'

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  src: string
  alt: string
  /** CSS object-position, e.g. "center 30%" so faces are never cropped */
  position?: string
  priority?: boolean
  wrapperClassName?: string
  /** Placeholder style while the photo is missing: light card or dark (for text overlays) */
  tone?: 'light' | 'dark'
}

/**
 * Responsive, lazy-loaded image. If a photo has not been added yet (or fails to load),
 * a branded panel is shown instead of a broken image icon.
 */
export function SmartImage({ src, alt, position = 'center', priority, className, wrapperClassName, tone = 'light', ...rest }: Props) {
  const [failed, setFailed] = useState(false)
  // Respect the build's base path ("/" in production, "./" in the preview build)
  const url = src.startsWith('/') ? import.meta.env.BASE_URL + src.slice(1) : src
  return (
    <div className={clsx('relative overflow-hidden bg-mist', wrapperClassName)}>
      {failed && tone === 'dark' ? (
        <div role="img" aria-label={alt} className="absolute inset-0 bg-[radial-gradient(90%_120%_at_85%_30%,#3975ED_0%,#1645D7_30%,#0B1D45_75%)]">
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(#ffffff26_1px,transparent_1px),linear-gradient(90deg,#ffffff26_1px,transparent_1px)] [background-size:48px_48px]" />
        </div>
      ) : failed ? (
        <div role="img" aria-label={alt}
          className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(120%_90%_at_20%_10%,#EAF2FF_0%,#D6E4FF_45%,#B9CEFA_100%)]">
          <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(#ffffff80_1px,transparent_1px),linear-gradient(90deg,#ffffff80_1px,transparent_1px)] [background-size:32px_32px]" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-royal shadow-card">
            <Cross className="h-7 w-7" strokeWidth={2.25} aria-hidden />
          </span>
        </div>
      ) : (
        <img
          src={url} alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          {...(priority ? { fetchpriority: 'high' } : {})}
          onError={() => setFailed(true)}
          style={{ objectPosition: position }}
          className={clsx('h-full w-full object-cover', className)}
          {...rest}
        />
      )}
    </div>
  )
}
