import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Icon } from '@/shared/ui/Icon'
import { LinkButton } from '@/shared/ui/LinkButton'
import { formatYears } from '../lib/project-utils'
import { CharacterThumb } from './CharacterThumb'
import { Img } from '@/shared/ui/Img'
import { Reveal } from '@/shared/ui/Reveal'

/**
 * One voiced project: cover on the left, info and links in the middle,
 * the characters Klaptuk voiced on the right (names live only there).
 */
export function ProjectRow({ project, teamsById }) {
  const { t } = useTranslation()
  const { pick, lang } = useLocalized()

  const title = pick(project.title)
  // Show the other-language title underneath when both exist.
  const altTitle = lang === 'uk' ? project.title.en : project.title.en ? project.title.uk : null
  const meta = [
    formatYears(project, t('voice.ongoing')),
    project.type && t(`types.${project.type}`),
    project.teams.map((id) => pick(teamsById[id]?.name) || id).join(' × '),
  ].filter(Boolean)

  return (
    <Reveal as="li" className="flex gap-4 border-b border-ink-700/70 py-6 last:border-b-0 sm:gap-6">
      <div className="w-20 shrink-0 sm:w-24">
        <div className="aspect-[2/3] overflow-hidden rounded-md border border-ink-700 bg-ink-800">
          {project.cover ? (
            <Img src={project.cover.url} alt={title} loading="lazy" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-muted">
              <Icon name="mic" className="size-6" />
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-5 lg:flex-row lg:gap-8">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{meta.join(' · ')}</p>
          <h4 className="mt-1 text-lg leading-snug font-semibold">{title}</h4>
          {altTitle && <p className="text-sm text-muted">{altTitle}</p>}
          {project.notes && <p className="mt-2 text-sm text-bone/75">{pick(project.notes)}</p>}

          <div className="mt-4 flex flex-wrap gap-2">
            {project.links.map((link) => (
              <LinkButton key={link.url} url={link.url} />
            ))}
          </div>
        </div>

        {project.roles.length > 0 && (
          <div className="lg:shrink-0">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase lg:text-right">{t('voice.characters')}</p>
            <div className="flex flex-wrap gap-3 lg:flex-nowrap lg:justify-end">
              {project.roles.map((role, i) => (
                <CharacterThumb key={role.name.uk} role={role} index={i} seed={`${project.id}-${role.name.uk}`} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Reveal>
  )
}
