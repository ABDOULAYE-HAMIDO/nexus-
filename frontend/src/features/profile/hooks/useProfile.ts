import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { profileService } from '../services/profileService'
import { EditProfilePayload } from '../types'

export function useProfile(username: string) {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: () => profileService.getProfile(username),
    enabled: !!username,
  })
}

export function useEditProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: EditProfilePayload) => profileService.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}

export function useProfileStats(username: string) {
  return useQuery({
    queryKey: ['profileStats', username],
    queryFn: () => profileService.getProfileStats(username),
    enabled: !!username,
    staleTime: 60_000,
  })
}

export function useFollowUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ username, action }: { username: string; action: 'follow' | 'unfollow' }) =>
      action === 'follow' ? profileService.follow(username) : profileService.unfollow(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })
}
