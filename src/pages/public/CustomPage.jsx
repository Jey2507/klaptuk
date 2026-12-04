import { useParams } from 'react-router'
import { PageBlocks } from '@/features/pages/components/PageBlocks'
import { usePage } from '@/features/pages/hooks'
import { useLocalized } from '@/shared/i18n/useLocalized'
import { Container } from '@/shared/ui/Container'
import { QueryState } from '@/shared/ui/QueryState'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import NotFoundPage from './NotFoundPage'

/** A page created in the admin ("вкладка"), rendered from its blocks. */
export default function CustomPage() {
  const { slug } = useParams()
  const { pick } = useLocalized()
  const pageQuery = usePage(slug)

  return (
    <QueryState query={pageQuery}>
      {(page) =>
        page ? (
          <Container className="pt-16">
            <SectionHeading as="h1" eyebrow={pick(page.eyebrow)} title={pick(page.title)} description={pick(page.description)} className="mb-12" />
            <PageBlocks blocks={page.blocks} />
          </Container>
        ) : (
          <NotFoundPage />
        )
      }
    </QueryState>
  )
}
