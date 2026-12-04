import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getProfile, listTeams, updateProfile } from './api'

export const useProfile = () => useQuery({ queryKey: ['profile'], queryFn: getProfile })

/** Saves a partial profile (e.g. `{ showreel }`) and refreshes everything that reads it. */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => queryClient.setQueryData(['profile'], profile),
  })
}

export function useTeams() {
  const query = useQuery({ queryKey: ['teams'], queryFn: listTeams })
  const byId = Object.fromEntries((query.data ?? []).map((team) => [team.id, team]))
  return { ...query, byId }
}
