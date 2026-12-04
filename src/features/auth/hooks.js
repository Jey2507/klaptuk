import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAuthState, onAuthChange, signIn, signOut } from './api'

const AUTH_KEY = ['auth']

/** `{ user, isAdmin }` of the current session; refreshes itself on sign in / sign out. */
export function useAuth() {
  const queryClient = useQueryClient()
  useEffect(() => onAuthChange(() => queryClient.invalidateQueries({ queryKey: AUTH_KEY })), [queryClient])
  return useQuery({ queryKey: AUTH_KEY, queryFn: getAuthState, staleTime: Infinity })
}

export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signIn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: AUTH_KEY }),
  })
}

export function useSignOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => queryClient.setQueryData(AUTH_KEY, { user: null, isAdmin: false }),
  })
}
