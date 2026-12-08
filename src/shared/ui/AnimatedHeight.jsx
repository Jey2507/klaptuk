import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'

/**
 * Smoothly animates its height whenever the content grows or shrinks
 * (show more / show less, filters, tab switches).
 */
export function AnimatedHeight({ className, children }) {
  const inner = useRef(null)
  const [height, setHeight] = useState()

  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return undefined
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      // box-content: the measured height is the content's, so padding passed in className is added, not clipped.
      className={cn('box-content overflow-y-clip transition-[height] duration-500 ease-(--ease-soft)', className)}
      style={{ height }}
    >
      <div ref={inner}>{children}</div>
    </div>
  )
}
