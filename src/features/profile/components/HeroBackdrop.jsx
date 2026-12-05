/**
 * Decorative background of the hero: two soft glows (flag blue behind the name,
 * warm gold behind the character portraits), a faint dot grid and paper grain.
 * The glows are positioned inside a content-width box, so on wide screens they
 * stay behind the content instead of drifting to the window edges.
 * The whole layer is masked to fade out at the bottom, so the hero melts into
 * the plain ink background of the next section without a visible edge.
 */
export function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_0%,#000_55%,transparent_100%)]"
    >
      <div className="relative mx-auto h-full max-w-6xl">
        {/* Flag blue, behind the name. */}
        <div className="absolute -top-48 -left-56 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgb(46_98_196/0.3),transparent)]" />
        {/* Warm gold, behind the portraits. Slightly orange so it does not turn olive on the blue-black ink. */}
        <div className="absolute -top-24 -right-40 size-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(242_176_64/0.16),transparent)] max-md:top-auto max-md:-bottom-24 max-md:left-1/2 max-md:-translate-x-1/2" />
      </div>
      {/* Faint dot grid, strongest around the content. */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(236_234_228/0.09)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_40%,#000,transparent)]" />
      <div className="paper-grain absolute inset-0 opacity-60" />
    </div>
  )
}
