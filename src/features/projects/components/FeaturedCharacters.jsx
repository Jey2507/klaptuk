import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { Img } from '@/shared/ui/Img'

/**
 * Hero visual: portraits of popular characters Klaptuk voiced.
 * Which ones is set in profile `heroCharacters` ({ projectId, character, image? }), edited in /admin/hero.
 * `image.url` is an optional hero-only photo; otherwise the role photo is used.
 */
export function FeaturedCharacters({ picks, projects }) {
  const { pick } = useLocalized()

  const items = picks
    .map(({ projectId, character, image }) => {
      const project = projects.find((p) => p.id === projectId)
      const role = project?.roles.find((r) => r.name.uk === character)
      const src = image?.url ?? role?.image
      return role && src ? { project, role, src } : null
    })
    .filter(Boolean)
    .slice(0, 6)

  return (
    <ul className="grid w-full max-w-md grid-cols-3 gap-3 sm:gap-4">
      {items.map(({ project, role, src }, i) => (
        <li
          key={`${project.id}-${role.name.uk}`}
          className={cn('animate-fade-up', i % 3 === 1 && 'mt-6')}
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <figure className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-ink-700 bg-ink-800 shadow-lg shadow-black/40">
            <Img
              src={src}
              alt={pick(role.name)}
              className="size-full object-cover object-top transition-transform duration-500 ease-(--ease-soft) group-hover:scale-105"
            />
            {/* Solid dark base + tall gradient keeps text readable on bright art (yellow, light green). */}
            <figcaption
              title={pick(project.title)}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950 from-35% via-ink-950/75 to-transparent px-2 pt-12 pb-2 sm:px-2.5 sm:pb-2.5"
            >
              <span className="block text-xs leading-tight font-semibold text-bone hyphens-auto [overflow-wrap:anywhere] sm:text-sm [text-shadow:0_1px_3px_rgb(0_0_0/0.8)]">
                {pick(role.name)}
              </span>
              {/* Only the character name by default; the project title slides in on hover (grid-rows trick). */}
              <span className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-(--ease-soft) group-hover:grid-rows-[1fr] group-hover:opacity-100">
                <span className="overflow-hidden">
                  <span className="block pt-0.5 text-[0.68rem] leading-snug text-bone/75">{pick(project.title)}</span>
                </span>
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}
