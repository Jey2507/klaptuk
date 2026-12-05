import { useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Tab state stored in the URL hash (e.g. /#posters), so header links and
 * shared URLs open the right tab. Falls back to the first tab.
 *
 * When the hash points elsewhere (e.g. /#teams) the last chosen tab is kept:
 * switching back to the default tab would resize the section mid-scroll and
 * the page would stop short of the target.
 */
export function useHashTab(tabs) {
  const { hash } = useLocation()
  const id = hash.slice(1)
  const [last, setLast] = useState(tabs.includes(id) ? id : tabs[0])
  if (tabs.includes(id) && id !== last) setLast(id)
  return tabs.includes(id) ? id : last
}
