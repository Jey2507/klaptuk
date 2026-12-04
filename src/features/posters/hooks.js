import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deletePoster, listPosters, reorderPosters, savePoster } from './api'

const KEY = ['posters']

export const usePosters = () => useQuery({ queryKey: KEY, queryFn: listPosters })

/** Total number of poster images, counting entries with several versions. */
export const countPosterImages = (posters = []) => posters.reduce((sum, p) => sum + (p.count ?? 1), 0)

const useRefreshPosters = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: KEY })
}

export function useSavePoster() {
  const refresh = useRefreshPosters()
  return useMutation({ mutationFn: savePoster, onSettled: refresh })
}

export function useDeletePoster() {
  const refresh = useRefreshPosters()
  return useMutation({ mutationFn: deletePoster, onSettled: refresh })
}

/** Optimistic: the list reorders instantly, and rolls back if saving fails. */
export function useReorderPosters() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reorderPosters,
    onMutate: async (posters) => {
      await queryClient.cancelQueries({ queryKey: KEY })
      const previous = queryClient.getQueryData(KEY)
      queryClient.setQueryData(KEY, posters.map((p, order) => ({ ...p, order })))
      return { previous }
    },
    onError: (_error, _posters, context) => queryClient.setQueryData(KEY, context.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
