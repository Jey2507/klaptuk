import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { Scrap } from '@/shared/ui/Scrap'
import { Img } from '@/shared/ui/Img'
import { leadHint } from '../lib/project-utils'

const TILTS = [-6, 4, 3, -5]

/**
 * A voiced character on a small torn scrap: photo if there is one,
 * otherwise the first letter (or a mic for "supporting characters"). A lead role is
 * marked by the gold scrap and name only (no role line: the pile has no room for it),
 * plus a hover hint saying which lead it is.
 * Sized so a 2x2 pile fits in the bottom-right corner of a voice card.
 */
export function CharacterThumb({ role, index = 0, seed, captionClassName }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const name = pick(role.name)
  const hint = leadHint(role, t)

  return (
    <figure title={hint ?? undefined} className={cn('flex w-[4.5rem] flex-col items-center gap-1.5 text-center', hint && 'cursor-help')}>
      <Scrap
        seed={seed}
        tone={role.lead ? 'gold' : 'light'}
        edges={['top', 'right', 'bottom', 'left']}
        depth={3}
        tilt={TILTS[index % TILTS.length]}
        className="size-16 transition-transform duration-300 ease-(--ease-soft) hover:scale-110"
        innerClassName="p-1"
      >
        {role.image ? (
          <Img src={role.image} alt={name} loading="lazy" className="size-full object-cover object-top" />
        ) : (
          <span className="grid size-full place-items-center bg-ink-800 text-xl font-bold text-bone/80">
            {role.kind === 'supporting' ? <Icon name="mic" className="size-6" /> : name.charAt(0)}
          </span>
        )}
      </Scrap>
      <figcaption className={cn('text-[0.7rem] leading-tight', captionClassName)}>
        <span className={cn('block', role.lead ? 'font-semibold text-gold-300' : 'text-bone/80')}>{name}</span>
      </figcaption>
    </figure>
  )
}
