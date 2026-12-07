import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { cn } from '@/shared/lib/cn'
import { linkIcon } from '@/shared/lib/link-icon'
import { Icon } from '@/shared/ui/Icon'
import { Logo } from '@/shared/ui/Logo'
import { Reveal } from '@/shared/ui/Reveal'
import { Section } from '@/shared/ui/Section'

/** Platform tint for secondary buttons: icon color plus hover border/background. Static strings for Tailwind. */
const PLATFORM_TINT = {
  telegram: 'hover:border-telegram hover:bg-telegram/10 [&_svg]:text-telegram',
  youtube: 'hover:border-youtube hover:bg-youtube/10 [&_svg]:text-youtube',
}

/** Donation links (monobank jar) sit apart from the contacts, in the card's top-right corner. */
const isSupport = (contact) => linkIcon(contact.url) === 'jar'

/**
 * Contact buttons carry two lines: what the link is for (`role`: Написати / Канал / YouTube)
 * and the handle, so two Telegram links are never confused. The first contact is the primary one.
 */
export function ContactsSection({ contacts }) {
  const { t } = useTranslation()
  const main = contacts.filter((c) => !isSupport(c))
  const support = contacts.filter(isSupport)

  return (
    <Section id="contacts" compact glow={{ tint: 'blue', side: 'center' }}>
      <Reveal variant="zoom">
      <div className="surface flex flex-col items-center gap-8 rounded-2xl border border-ink-700 bg-ink-900/90 backdrop-blur-sm px-6 py-10 text-center sm:px-12 lg:flex-row lg:gap-10 lg:text-left">
        <Logo size="lg" alt="" className="size-32 shrink-0 rounded-xl ring-1 ring-white/10 sm:size-40 lg:size-48" />
        <div className="w-full min-w-0 flex-1">
          {/*
            One grid for the heading, the support jar and the contacts: from lg the jar sits in the last column,
            right above the last contact button (YouTube), with the same width; on phones it comes after the contacts.
          */}
          <div className="grid w-full gap-3 lg:grid-cols-3">
            <div className="mb-3 lg:col-span-2">
              <p className="text-sm font-semibold text-gold-400">{t('contacts.eyebrow')}</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t('contacts.title')}</h2>
              {/* What can be ordered: quiet tags with a gold dot, they wrap cleanly on narrow screens. */}
              <ul aria-label={t('contacts.offerLabel')} className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
                {t('contacts.offer', { returnObjects: true }).map((item) => (
                  <li key={item} className="flex items-center gap-2 rounded-full bg-ink-800 px-3 py-1 text-sm text-bone/80">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            {/* Equal-width buttons that fill the column, so the card has no ragged empty edge on the right. */}
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] lg:col-span-3 lg:row-start-2 lg:grid-cols-subgrid">
              {main.map((contact, i) => (
                <li key={contact.url} className="min-w-0">
                  <ContactButton contact={contact} primary={i === 0} />
                </li>
              ))}
            </ul>
            {/* After the contacts in the DOM (last on phones), lifted above the last button from lg. */}
            {support.length > 0 && (
              <ul className="flex flex-col gap-3 lg:col-start-3 lg:row-start-1 lg:self-end">
                {support.map((contact) => (
                  <li key={contact.url}>
                    <ContactButton contact={contact} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      </Reveal>
    </Section>
  )
}

function ContactButton({ contact, primary = false }) {
  const { pick } = useLocalized()
  const icon = linkIcon(contact.url)
  return (
    <a
      href={contact.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'group flex h-full w-full items-center gap-3 rounded-md border px-5 py-3 text-left transition-colors duration-200',
        primary
          ? 'border-gold-400 bg-gold-400 text-ink-950 hover:border-gold-300 hover:bg-gold-300'
          : cn('border-ink-600 bg-ink-800/60 text-bone', PLATFORM_TINT[icon] ?? 'hover:border-gold-400'),
      )}
    >
      <Icon name={icon} className="size-5 shrink-0" />
      <span className="flex min-w-0 flex-col">
        {contact.role && (
          <span
            className={cn(
              'text-[0.7rem] font-semibold tracking-wider uppercase',
              primary ? 'text-ink-950/70' : 'text-muted transition-colors duration-200 group-hover:text-bone',
            )}
          >
            {pick(contact.role)}
          </span>
        )}
        <span className="truncate text-base leading-tight font-semibold">{contact.label}</span>
      </span>
    </a>
  )
}
