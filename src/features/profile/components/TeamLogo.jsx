import { cn } from '@/shared/lib/cn'

/**
 * A team logo in its own shape, no scrap frame. The files are black line art on transparency,
 * so they are recolored to light ink to stay visible on the dark page.
 * Until a logo is uploaded, the first letter of the name stands in.
 */
export function TeamLogo({ team, name, className }) {
  if (team.logo?.url) {
    return (
      <img
        src={team.logo.url}
        alt=""
        loading="lazy"
        className={cn('shrink-0 object-contain opacity-90 brightness-0 invert', className)}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className={cn('grid shrink-0 place-items-center rounded-md border border-ink-600 font-extrabold text-gold-400', className)}
    >
      {name.replace(/^ТО\s+/, '').charAt(0)}
    </span>
  )
}
