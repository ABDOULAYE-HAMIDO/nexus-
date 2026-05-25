import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'

interface InfiniteScrollProps {
  hasNextPage: boolean
  fetchNextPage: () => void
  loading: boolean
  children: React.ReactNode
}

export function InfiniteScroll({ hasNextPage, fetchNextPage, loading, children }: InfiniteScrollProps) {
  const sentinelRef = useIntersectionObserver(() => {
    if (hasNextPage && !loading) fetchNextPage()
  })

  return (
    <>
      {children}
      {hasNextPage && <div ref={sentinelRef} className="h-4" />}
      {loading && <div className="text-center py-4 text-text-secondary">Chargement...</div>}
    </>
  )
}
