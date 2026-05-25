import { useInfiniteQuery } from '@tanstack/react-query'
import { feedService } from '../services/feedService'
import { usePostStore } from '../store/postStore'
import { useEffect } from 'react'

export function useFeed() {
  const { setPosts, appendPosts, setHasMore, setPage } = usePostStore()

  const query = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam = 1 }) => feedService.getFeed(pageParam),
    getNextPageParam: (lastPage) => lastPage.next ? (lastPage.next as unknown as number) : undefined,
    initialPageParam: 1,
  })

  useEffect(() => {
    if (query.data) {
      const allPosts = query.data.pages.flatMap((p) => p.results)
      if (query.data.pages.length === 1) {
        setPosts(allPosts)
      } else {
        appendPosts(allPosts)
      }
      setPage(query.data.pages.length)
      setHasMore(!!query.data.pages[query.data.pages.length - 1]?.next)
    }
  }, [query.data, setPosts, appendPosts, setPage, setHasMore])

  return query
}
