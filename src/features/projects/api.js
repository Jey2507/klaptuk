import { contentSource } from '@/shared/api/content-source'

export const listProjects = () => contentSource.list('projects')
