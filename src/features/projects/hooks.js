import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteProject, listProjects, saveProject } from './api'

const KEY = ['projects']

export const useProjects = () => useQuery({ queryKey: KEY, queryFn: listProjects })

// Posters show their linked project, so refresh both after a change.
const useRefresh = () => {
  const queryClient = useQueryClient()
  return () => Promise.all([KEY, ['posters']].map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}

export function useSaveProject() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: saveProject, onSettled: refresh })
}

export function useDeleteProject() {
  const refresh = useRefresh()
  return useMutation({ mutationFn: deleteProject, onSettled: refresh })
}
