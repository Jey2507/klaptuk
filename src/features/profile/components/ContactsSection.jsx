import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { linkIcon } from '@/shared/lib/link-icon'
import { Icon } from '@/shared/ui/Icon'
import { Logo } from '@/shared/ui/Logo'
import { Section } from '@/shared/ui/Section'

/**
 * Contact buttons carry two lines: what the link is for (`role`: Написати / Канал / YouTube)
 * and the handle, so two Telegram links are never confused. The first contact is the primary one.
 */
export function ContactsSection({ contacts }) {
  const { t } = useTranslation()
  const { pick } = useLocalized()

  return (
    <Section id="contacts" compact>
      <div className="flex flex-col items-center gap-8 rounded-2xl border border-ink-700 bg-ink-900 px-6 py-10 text-center sm:px-12 lg:flex-row lg:text-left">
        <Logo size="sm" alt="" className="size-24 shrink-0 rounded-xl ring-1 ring-white/10 lg:size-[9.25rem]" />
        <div className="w-full min-w-0 flex-1">
          <div className="flex flex-col items-center gap-6 lg:items-start">
            <div>
              <p className="text-sm font-semibold text-gold-400">{t('contacts.eyebrow')}</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t('contacts.title')}</h2>
              {/* What can be ordered: same dotted rhythm as the role line in the hero. */}
              <ul
                aria-label={t('contacts.offerLabel')}
                className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.95rem] text-bone/75 lg:justify-start"
              >
                {t('contacts.offer', { returnObjects: true }).map((item, i) => (
                  <li key={item} className="flex items-center gap-3">
                    {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-gold-400" />}
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
              {contacts.map((contact, i) => {
                const primary = i === 0
                return (
                  <li key={contact.url}>
                    <a
                      href={contact.url}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        'group flex w-full items-center gap-3 rounded-md px-5 py-3 text-left transition-colors duration-200 sm:inline-flex sm:w-auto',
                        primary
                          ? 'bg-gold-400 text-ink-950 hover:bg-gold-300'
                          : 'border border-ink-600 bg-ink-800/60 text-bone hover:border-gold-400',
                      )}
                    >
                      <Icon name={linkIcon(contact.url)} className="size-5 shrink-0" />
                      <span className="flex flex-col">
                        {contact.role && (
                          <span
                            className={cn(
                              'text-[0.7rem] font-semibold tracking-wider uppercase',
                              primary
                                ? 'text-ink-950/70'
                                : 'text-muted transition-colors duration-200 group-hover:text-gold-300',
                            )}
                          >
                            {pick(contact.role)}
                          </span>
                        )}
                        <span className="text-base leading-tight font-semibold">{contact.label}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  )
}
