import { contentSource } from '@/shared/api/content-source'

export const listPosters = () => contentSource.list('posters')
