import { useQuery } from '@tanstack/react-query'
import { getPage, listPages } from './api'

export const usePages = () => useQuery({ queryKey: ['pages'], queryFn: listPages })
export const usePage = (slug) => useQuery({ queryKey: ['pages', slug], queryFn: () => getPage(slug) })
