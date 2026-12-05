import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'

/**
 * Warns before leaving a form with unsaved changes: in-app navigation shows <LeaveDialog>
 * (render it while `blocker.state === 'blocked'`), closing the tab shows the browser prompt.
 * Call `allowLeave()` right before navigating away on purpose (after create / delete).
 */
export function useUnsavedGuard(dirty) {
  const leaving = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  return {
    blocker,
    allowLeave: () => {
      leaving.current = true
    },
  }
}
