import { useCallback, useState } from 'react'
import { cn } from '@/shared/lib/cn'

/**
 * <img> that shows a shimmering skeleton (on the image box itself, so layouts stay
 * untouched) until the image is ready to paint, then fades in from a soft blur.
 *
 * "Ready" means downloaded AND decoded: a cached image still has to be decoded, which
 * takes a noticeable moment for big posters, so we wait for img.decode() every time
 * instead of trusting `complete`.
 *
 * `loadingClassName` is applied only while loading: give images without a fixed size
 * (`h-auto w-full`) a temporary box, e.g. `aspect-[2/3]`, so the skeleton is visible.
 * Not for transparent images (logos): the skeleton would show through them.
 */
export function Img({ src, className, loadingClassName, onLoad, onError, ...props }) {
  // Keyed by src, so switching the src (showreel thumbnail) shows the skeleton again.
  const [status, setStatus] = useState({ src: null, value: 'loading' })
  const state = status.src === src ? status.value : 'loading'

  const reveal = useCallback(
    (node) => {
      const done = () => setStatus({ src, value: 'loaded' })
      // decode() rejects if the src changed meanwhile; the keyed status ignores stale updates anyway.
      if (node.decode) node.decode().then(done, () => node.naturalWidth && done())
      else done()
    },
    [src],
  )

  // Already downloaded before React attached onLoad (cache): still wait for the decode.
  const ref = useCallback(
    (node) => {
      if (node?.complete && node.naturalWidth) reveal(node)
    },
    [reveal],
  )

  return (
    <img
      ref={ref}
      src={src}
      decoding="async"
      onLoad={(e) => {
        reveal(e.currentTarget)
        onLoad?.(e)
      }}
      onError={(e) => {
        setStatus({ src, value: 'error' })
        onError?.(e)
      }}
      className={cn(
        className,
        state === 'loading' && cn('img-loading', loadingClassName),
        state === 'loaded' && 'animate-img-in',
        state === 'error' && 'bg-ink-800 text-transparent',
      )}
      {...props}
    />
  )
}
