import { contentSource } from '@/shared/api/content-source'

export const listPages = () => contentSource.list('pages')
export const getPage = (slug) => contentSource.getOne('pages', slug)
