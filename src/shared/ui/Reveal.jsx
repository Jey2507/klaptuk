import { useEffect, useRef } from 'react'

/*
 * One observer for every revealed block. When an element first enters the viewport it gets
 * `data-shown` and CSS (index.css, [data-reveal]) transitions it in; then it is never hidden again.
 * The attribute is set on the DOM directly, so revealing costs no React re-render.
 */
let observer = null
function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.dataset.shown = ''
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  return observer
}

/**
 * Animates its content in when it scrolls into view.
 * `variant`: up (default), left / right (slide in from that side, `up` on phones), zoom, fade.
 * `delay` in ms staggers siblings (cards in a row).
 * Do not put translate/scale/transition utilities on the same element: wrap instead.
 */
export function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, style, children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.shown = ''
      return undefined
    }
    const io = getObserver()
    io.observe(node)
    return () => io.unobserve(node)
  }, [])

  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      style={delay ? { ...style, '--reveal-delay': `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </Tag>
  )
}
