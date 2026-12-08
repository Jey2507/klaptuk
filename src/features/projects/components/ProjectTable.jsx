import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { ConfirmLink } from '@/shared/ui/ConfirmLink'
import { formatYears, leadHint } from '../lib/project-utils'

const TH = 'px-3 py-3 font-semibold'
const COLUMNS = 5

/**
 * Plain numbered list of voice work (the "list" view), for counting titles: every match at once,
 * a total in the footer. A real table, so it also copies cleanly into a spreadsheet.
 * `groups` = groupByYear() output: each year is a heading row (with its count) instead of a column,
 * numbering runs through all years. A multi-year project shows its range next to the title.
 * Unlike the cards, character names are text here (lead roles in gold).
 * On narrow screens the format and characters fold under the title.
 */
export function ProjectTable({ groups, teamsById }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()
  const ongoing = t('voice.ongoing')
  // Numbering runs through all years: each group starts after the previous ones.
  const starts = groups.map((_, g) => groups.slice(0, g).reduce((sum, [, items]) => sum + items.length, 0))
  const total = groups.reduce((sum, [, items]) => sum + items.length, 0)

  const characters = (project) =>
    project.roles.map((role, i) => (
      <Fragment key={role.name.uk}>
        {i > 0 && ', '}
        <span className={role.lead ? 'cursor-help text-gold-300' : undefined} title={leadHint(role, t) ?? undefined}>
          {pick(role.name)}
        </span>
      </Fragment>
    ))

  return (
    <div className="surface mt-8 animate-fade-in overflow-x-auto rounded-lg border border-ink-700 bg-ink-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink-700 text-xs tracking-wider text-muted uppercase">
          <tr>
            <th scope="col" className={`${TH} w-12 pl-4 text-right`}>{t('works.list.number')}</th>
            <th scope="col" className={TH}>{t('works.list.title')}</th>
            <th scope="col" className={`${TH} hidden md:table-cell`}>{t('works.list.format')}</th>
            <th scope="col" className={`${TH} hidden lg:table-cell`}>{t('works.list.teams')}</th>
            <th scope="col" className={`${TH} hidden pr-4 md:table-cell`}>{t('works.list.characters')}</th>
          </tr>
        </thead>
        {groups.map(([year, items], g) => (
          <tbody key={year}>
            <tr className="border-b border-ink-800 bg-ink-800/40">
              <th scope="rowgroup" colSpan={COLUMNS} className="px-4 pt-4 pb-2 text-left">
                <span className="text-base font-bold text-gold-400 tabular-nums">{year}</span>
                <span className="ml-2 text-xs font-normal text-muted tabular-nums">{t('voice.count', { count: items.length })}</span>
              </th>
            </tr>
            {items.map((project, i) => {
              const title = pick(project.title)
              const link = project.links[0]
              const range = project.yearTo === project.yearFrom ? '' : formatYears(project, ongoing)
              const type = project.type ? t(`types.${project.type}`) : ''
              return (
                <tr key={project.id} className="border-b border-ink-800 align-top transition-colors duration-200 last:border-0 hover:bg-ink-800/60">
                  <td className="py-2.5 pr-3 pl-4 text-right text-muted tabular-nums">{starts[g] + i + 1}</td>
                  <td className="px-3 py-2.5">
                    {link ? (
                      <ConfirmLink
                        url={link.url}
                        className="font-semibold underline decoration-bone/20 underline-offset-4 transition-colors duration-200 hover:text-gold-300 hover:decoration-gold-400"
                      >
                        {title}
                      </ConfirmLink>
                    ) : (
                      <span className="font-semibold">{title}</span>
                    )}
                    {range && <span className="ml-2 text-xs whitespace-nowrap text-muted tabular-nums">{range}</span>}
                    {type && <p className="mt-0.5 text-xs text-muted md:hidden">{type}</p>}
                    {project.roles.length > 0 && <p className="mt-0.5 text-xs text-bone/80 md:hidden">{characters(project)}</p>}
                  </td>
                  <td className="hidden px-3 py-2.5 text-muted md:table-cell">{type}</td>
                  <td className="hidden px-3 py-2.5 text-muted lg:table-cell">
                    {project.teams.map((id) => pick(teamsById[id]?.name) || id).join(' × ')}
                  </td>
                  <td className="hidden py-2.5 pr-4 pl-3 md:table-cell">{characters(project)}</td>
                </tr>
              )
            })}
          </tbody>
        ))}
        <tfoot className="border-t border-ink-700">
          <tr>
            <td colSpan={COLUMNS} className="px-4 py-3 text-right text-sm text-muted tabular-nums">
              {t('works.list.total')}: <span className="font-semibold text-gold-300">{t('voice.count', { count: total })}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
