import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/ui/Reveal'
import { Section } from '@/shared/ui/Section'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { youtubeThumb as thumb } from '../lib/youtube'
import { Img } from '@/shared/ui/Img'

/**
 * Voice samples right after the hero: one big YouTube player and, when there are
 * several videos, a playlist next to it. The iframe is created only after a click
 * (thumbnail + play button before that), so the page does not load YouTube on open.
 * Data: profile.showreel = [{ youtubeId, title{uk,en}, note?{uk,en} }], first = main.
 */
export function ShowreelSection({ videos = [] }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const [activeId, setActiveId] = useState(videos[0]?.youtubeId)
  const [playing, setPlaying] = useState(false)

  if (!videos.length) return null
  const active = videos.find((v) => v.youtubeId === activeId) ?? videos[0]

  const select = (id) => {
    setActiveId(id)
    setPlaying(true)
  }

  return (
    <Section id="showreel" glow={{ tint: 'gold', side: 'right' }}>
      <SectionHeading eyebrow={t('showreel.eyebrow')} title={t('showreel.title')} description={t('showreel.description')} />

      <div className={cn('mt-12 grid grid-cols-[minmax(0,1fr)] gap-6', videos.length > 1 && 'lg:grid-cols-[minmax(0,1fr)_20rem]')}>
        <Reveal variant="zoom">
          <div
            key={active.youtubeId}
            className="relative aspect-video animate-fade-up overflow-hidden rounded-lg border border-ink-700 bg-ink-900 shadow-2xl shadow-black/40"
          >
            {playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?autoplay=1&rel=0`}
                title={pick(active.title)}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 size-full"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group absolute inset-0 size-full cursor-pointer"
                aria-label={`${t('showreel.play')}: ${pick(active.title)}`}
              >
                <Img src={thumb(active.youtubeId)} alt="" className="size-full object-cover" />
                <span className="absolute inset-0 bg-ink-950/35 transition-colors duration-300 group-hover:bg-ink-950/15" />
                {/* Dark glass with a thin gold ring; it fills with gold only on hover, so the cover stays visible. */}
                <span className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full border border-gold-400/70 bg-ink-950/60 text-gold-400 shadow-xl backdrop-blur-sm transition-[scale,background-color,color,border-color] duration-300 ease-(--ease-soft) group-hover:scale-110 group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-ink-950 sm:size-[4.5rem]">
                  {/* Triangle spans x 7..19.3 of 24: bbox ~1 unit right of center, which looks optically centered. */}
                  <svg viewBox="0 0 24 24" className="size-7 sm:size-8" fill="currentColor" aria-hidden="true">
                    <path d="M7 5.5v13a1 1 0 0 0 1.5.86l10.3-6.5a1 1 0 0 0 0-1.72L8.5 4.64A1 1 0 0 0 7 5.5Z" />
                  </svg>
                </span>
              </button>
            )}
          </div>
          {/* With a playlist the active item already shows title + note, so the caption is only for a single video. */}
          {videos.length === 1 && (
            <>
              <h3 className="mt-5 text-xl font-bold">{pick(active.title)}</h3>
              {active.note && <p className="mt-1 text-muted">{pick(active.note)}</p>}
            </>
          )}
        </Reveal>

        {videos.length > 1 && (
          // On desktop the list is exactly as tall as the player and scrolls when there are many videos.
          <Reveal variant="right" delay={150} className="min-w-0 lg:relative">
            <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:absolute lg:inset-0 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pr-1 lg:pb-0">
              {videos.map((video) => {
                const current = video.youtubeId === active.youtubeId
                return (
                  <li key={video.youtubeId} className="w-[min(15rem,75%)] shrink-0 snap-start lg:w-auto">
                    <button
                      type="button"
                      onClick={() => select(video.youtubeId)}
                      aria-current={current || undefined}
                      className={cn(
                        'group flex w-full cursor-pointer flex-col gap-3 rounded-lg border p-2.5 text-left transition-colors duration-200 lg:flex-row lg:items-center',
                        current ? 'border-gold-400/60 bg-ink-900' : 'border-ink-700 bg-ink-950 hover:border-ink-600 hover:bg-ink-900',
                      )}
                    >
                      <Img
                        src={thumb(video.youtubeId)}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-full shrink-0 rounded-sm object-cover lg:w-32"
                      />
                      <span className="min-w-0">
                        <span
                          className={cn(
                            'line-clamp-2 text-sm leading-snug font-semibold transition-colors duration-200',
                            current ? 'text-gold-400' : 'text-bone group-hover:text-bone',
                          )}
                        >
                          {pick(video.title)}
                        </span>
                        {video.note && <span className="mt-1 line-clamp-1 block text-xs text-muted">{pick(video.note)}</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        )}
      </div>
    </Section>
  )
}
