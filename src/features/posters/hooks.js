import { useQuery } from '@tanstack/react-query'
import { listPosters } from './api'

export const usePosters = () => useQuery({ queryKey: ['posters'], queryFn: listPosters })

/** Total number of poster images, counting entries with several versions. */
export const countPosterImages = (posters = []) => posters.reduce((sum, p) => sum + (p.count ?? 1), 0)
