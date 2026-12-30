import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { nextHunt, useHuntStore } from '../lib/logo-hunt'
import { HuntMark, HuntPlayButton } from './LogoHunt'
import { PosterModal } from './PosterModal'

/** White "?" scrap on the posters tab: opens the explainer of the "Де лого?" game below the tabs. */
export function HuntExplainerToggle({ open, onToggle, disabled = false, className }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="hunt-explainer"
      // Disabled = not focusable and transparent to the pointer, so the card under it gets the click.
      disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      aria-label={t('hunt.explainer.toggle')}
      title={t('hunt.explainer.toggle')}
      className={cn(
        'group/hunt rounded-sm transition-transform duration-300 ease-(--ease-soft) hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400',
        open && 'scale-110',
        disabled && 'pointer-events-none',
        className,
      )}
    >
      <HuntMark seed="hunt-explainer" tilt={8} className="size-11 sm:size-12" glyphClassName="text-2xl sm:text-[1.7rem]" />
    </button>
  )
}

/**
 * What the "?" marks on posters mean, in Klaptuk's words, with the difficulty legend.
 * "Шукати" opens the first poster with logos still to find straight in the fullscreen viewer.
 */
export function HuntExplainer({ posters, onClose }) {
  const { t } = useTranslation()
  const store = useHuntStore()
  const next = nextHunt(posters, null, store)
  // Frozen on click: the modal keeps its own poster, so progress made inside it does not swap it.
  const [playing, setPlaying] = useState(null)
  return (
    <div id="hunt-explainer" className="animate-fade-up pt-5">
      <div className="surface flex flex-col gap-5 rounded-xl border border-ink-700 bg-ink-900 p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <HuntMark seed="hunt-explainer-title" tilt={8} className="size-10 shrink-0" glyphClassName="text-2xl" />
          <h3 className="flex-1 text-lg font-bold sm:text-xl">{t('hunt.explainer.title')}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.close')}
            className="-my-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-md text-muted transition-colors duration-200 hover:bg-ink-800 hover:text-gold-300"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-4">
          {t('hunt.explainer.text', { returnObjects: true }).map((paragraph) => (
            <p key={paragraph} className="leading-relaxed text-bone/85">
              {paragraph}
            </p>
          ))}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={t('hunt.levelLabel')}>
            {['easy', 'medium', 'hard'].map((level) => (
              <li key={level} className="flex items-center gap-2">
                <HuntMark level={level} seed={`legend-${level}`} className="size-6" glyphClassName="text-sm" tilt={-4} />
                {t(`hunt.level.${level}`)}
              </li>
            ))}
          </ul>
          {next ? (
            <HuntPlayButton onClick={() => setPlaying(next)} className="self-start" />
          ) : (
            <p className="font-bold text-gold-400">{t('hunt.allDone')}</p>
          )}
        </div>
      </div>
      {playing && <PosterModal poster={playing.poster} huntIndex={playing.index} onClose={() => setPlaying(null)} />}
    </div>
  )
}
