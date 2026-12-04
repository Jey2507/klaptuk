import { useLocation } from 'react-router'

/**
 * Tab state stored in the URL hash (e.g. /#posters), so header links and
 * shared URLs open the right tab. Falls back to the first tab.
 */
export function useHashTab(tabs) {
  const { hash } = useLocation()
  const id = hash.slice(1)
  return tabs.includes(id) ? id : tabs[0]
}
