/*
 * The static loader in index.html (#boot-loader) paints before any JS or CSS arrives.
 * A <PageLoader> mounted while it is still there "holds" it instead of rendering a copy,
 * so the swap never flickers. When nothing holds it any more, it fades out and goes away.
 */
const BOOT_ID = 'boot-loader'
let holders = 0

export const hasBootLoader = () => Boolean(document.getElementById(BOOT_ID))

/** Keeps the boot loader on screen; returns the release function. */
export function holdBootLoader() {
  holders += 1
  return () => {
    holders -= 1
    releaseBootLoader()
  }
}

/** Fades out and removes the boot loader unless something still holds it. */
export function releaseBootLoader() {
  // Deferred: StrictMode remounts and route swaps re-take the hold within the same tick.
  setTimeout(() => {
    const el = document.getElementById(BOOT_ID)
    if (holders > 0 || !el) return
    el.removeAttribute('id')
    // The app was ready almost instantly: drop it at once, a fade would only flash.
    if (performance.now() < 600) return el.remove()
    el.classList.add('is-done')
    setTimeout(() => el.remove(), 400)
  })
}
