import { cn } from '@/shared/lib/cn'

/**
 * A team logo in its own shape, no scrap frame. Line-art files (black on transparency) are
 * recolored to light ink to stay visible on the dark page; `logo.kind: 'avatar'` marks a full-color
 * channel avatar, shown as is in a circle. Until a logo is uploaded, the first letter of the name stands in.
 */
export function TeamLogo({ team, name, className }) {
  if (team.logo?.url) return <ChannelAvatar logo={team.logo} className={className} />
  return (
    <span
      aria-hidden="true"
      className={cn('grid shrink-0 place-items-center rounded-md border border-ink-600 font-extrabold text-gold-400', className)}
    >
      {name.replace(/^ТО\s+/, '').charAt(0)}
    </span>
  )
}

/** A logo or avatar image (`{ url, kind? }`); also used for profile activities. */
export function ChannelAvatar({ logo, className }) {
  const avatar = logo.kind === 'avatar'
  return (
    <img
      src={logo.url}
      alt=""
      loading="lazy"
      className={cn(
        'shrink-0',
        avatar ? 'rounded-full object-cover ring-1 ring-ink-600' : 'object-contain opacity-90 brightness-0 invert',
        className,
      )}
    />
  )
}
