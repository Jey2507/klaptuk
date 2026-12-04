import { useQuery } from '@tanstack/react-query'
import { listProjects } from './api'

export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: listProjects })
