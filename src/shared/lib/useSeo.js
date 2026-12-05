import { useEffect } from 'react'

/** Finds or creates `<meta {attr}="{key}">` in <head>. */
function meta(attr, key) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.append(el)
  }
  return el
}

/**
 * Per-page <title>, description and robots. index.html carries the Ukrainian defaults for
 * crawlers that do not run JS (Telegram, Facebook); this keeps them in sync with the page and language.
 * `noindex` hides the page from search engines (404, admin).
 */
export function useSeo({ title, description, noindex = false }) {
  useEffect(() => {
    if (title) {
      document.title = title
      meta('property', 'og:title').content = title
    }
    if (description) {
      meta('name', 'description').content = description
      meta('property', 'og:description').content = description
    }
    const robots = meta('name', 'robots')
    robots.content = noindex ? 'noindex, nofollow' : 'index, follow'
  }, [title, description, noindex])
}
