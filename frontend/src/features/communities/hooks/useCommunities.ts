import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { communityService } from '../services/communityService'
import { useCommunityStore } from '../store/communityStore'
import { CreateCommunityPayload } from '../types'

export function useCommunities() {
  const setCommunities = useCommunityStore((state) => state.setCommunities)
  const query = useQuery({
    queryKey: ['communities'],
    queryFn: () => communityService.getCommunities(),
  })
  useEffect(() => {
    if (query.data) setCommunities(query.data.results || query.data)
  }, [query.data, setCommunities])
  return query
}

export function useCommunity(slug: string) {
  const setCurrentCommunity = useCommunityStore((state) => state.setCurrentCommunity)
  const query = useQuery({
    queryKey: ['community', slug],
    queryFn: () => communityService.getCommunity(slug),
    enabled: !!slug,
  })
  useEffect(() => {
    if (query.data) setCurrentCommunity(query.data)
  }, [query.data, setCurrentCommunity])
  return query
}

export function useCreateCommunity() {
  const queryClient = useQueryClient()
  const addCommunity = useCommunityStore((state) => state.addCommunity)
  return useMutation({
    mutationFn: (payload: CreateCommunityPayload) => communityService.createCommunity(payload),
    onSuccess: (data) => {
      addCommunity(data)
      queryClient.invalidateQueries({ queryKey: ['communities'] })
    },
  })
}

export function useJoinCommunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ slug, action }: { slug: string; action: 'join' | 'leave' }) =>
      action === 'join' ? communityService.joinCommunity(slug) : communityService.leaveCommunity(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community'] })
      queryClient.invalidateQueries({ queryKey: ['communities'] })
    },
  })
}
