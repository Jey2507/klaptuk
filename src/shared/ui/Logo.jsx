import { cn } from '@/shared/lib/cn'

/** Klaptuk's own logo (handwritten name on a torn scrap over the Ukrainian flag). */
export function Logo({ size = 'sm', alt = '', className }) {
  const src = size === 'lg' ? '/brand/logo-640.webp' : '/brand/logo-160.webp'
  return <img src={src} alt={alt} width={size === 'lg' ? 640 : 160} height={size === 'lg' ? 640 : 160} className={cn('object-cover', className)} />
}
