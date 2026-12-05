import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/shared/lib/query-client'
import { releaseBootLoader } from '@/shared/lib/boot-loader'
import { router } from './router'

export default function App() {
  // Pages that show no <PageLoader> of their own (404, login...) just drop the boot loader.
  useEffect(releaseBootLoader, [])

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
