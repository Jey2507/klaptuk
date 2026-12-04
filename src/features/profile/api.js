import { contentSource } from '@/shared/api/content-source'

export const getProfile = () => contentSource.getProfile()
export const updateProfile = (patch) => contentSource.updateProfile(patch)
export const listTeams = () => contentSource.list('teams')
