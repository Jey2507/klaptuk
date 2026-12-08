import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { Icon } from './Icon'

const MODES = ['grid', 'list']

/** Tiles / list switch (like the view buttons in a file manager), shared by the voice and poster tabs. */
export function ViewToggle({ value, onChange, className }) {
  const { t } = useTranslation()

  return (
    <div role="group" aria-label={t('works.view.label')} className={cn('inline-flex shrink-0 gap-0.5 rounded-md border border-ink-600 p-0.5', className)}>
      {MODES.map((mode) => {
        const active = value === mode
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={active}
            aria-label={t(`works.view.${mode}`)}
            title={t(`works.view.${mode}`)}
            onClick={() => onChange(mode)}
            className={cn(
              'grid size-8 place-items-center rounded transition-colors duration-200',
              active ? 'bg-gold-400/10 text-gold-300' : 'text-muted hover:text-bone',
            )}
          >
            <Icon name={mode} className="size-4.5" />
          </button>
        )
      })}
    </div>
  )
}
