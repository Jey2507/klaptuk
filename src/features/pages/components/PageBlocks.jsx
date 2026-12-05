import { ExternalLinks } from '@/features/profile/components/ExternalLinks'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Scrap } from '@/shared/ui/Scrap'
import { Img } from '@/shared/ui/Img'

/**
 * Renders a custom page built in the admin from a list of blocks:
 *   { type: 'text',  body: {uk,en} }           paragraphs split by blank lines
 *   { type: 'quote', body: {uk,en} }           torn-paper quote
 *   { type: 'image', url, caption?: {uk,en} }
 *   { type: 'video', youtubeId }
 *   { type: 'links', links: [{label,url}] }
 * Unknown block types are skipped, so old pages keep working when new types appear.
 */
export function PageBlocks({ blocks = [] }) {
  const { pick } = useLocalized()

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      {blocks.map((block, i) => {
        const key = block.id ?? i
        switch (block.type) {
          case 'text':
            return (
              <div key={key} className="flex flex-col gap-4 text-base leading-relaxed text-bone/90">
                {pick(block.body)
                  .split(/\n{2,}/)
                  .map((para, j) => (
                    <p key={j}>{para}</p>
                  ))}
              </div>
            )
          case 'quote':
            return (
              <Scrap key={key} tone="light" tilt={-1} tape innerClassName="px-8 py-6">
                <blockquote className="font-display text-lg leading-snug">{pick(block.body)}</blockquote>
              </Scrap>
            )
          case 'image':
            return (
              <figure key={key} className="flex flex-col gap-2">
                <Img src={block.url} alt={pick(block.caption)} loading="lazy" className="rounded-sm" loadingClassName="aspect-video w-full" />
                {block.caption && <figcaption className="text-sm text-muted">{pick(block.caption)}</figcaption>}
              </figure>
            )
          case 'video':
            return (
              <div key={key} className="aspect-video overflow-hidden rounded-sm border border-ink-700">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${block.youtubeId}`}
                  title={pick(block.caption) || 'YouTube'}
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="size-full"
                />
              </div>
            )
          case 'links':
            return <ExternalLinks key={key} links={block.links} />
          default:
            return null
        }
      })}
    </div>
  )
}
