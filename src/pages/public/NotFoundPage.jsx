import { useTranslation } from 'react-i18next'
import { useSeo } from '@/shared/lib/useSeo'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Container } from '@/shared/ui/Container'
import { Scrap } from '@/shared/ui/Scrap'

export default function NotFoundPage() {
  const { t } = useTranslation()
  useSeo({ title: t('seo.notFound'), noindex: true })
  return (
    <Container className="grid place-items-center py-32">
      <Scrap seed="404" tone="light" edges={['top', 'right', 'bottom', 'left']} innerClassName="px-12 py-10 text-center">
        <p className="text-6xl font-extrabold text-gold-600">404</p>
        <h1 className="mt-3 text-xl font-bold">{t('notFound.title')}</h1>
        <p className="mt-2 text-sm opacity-75">{t('notFound.text')}</p>
      </Scrap>
      <ButtonLink to="/" className="mt-12">
        {t('nav.home')}
      </ButtonLink>
    </Container>
  )
}
