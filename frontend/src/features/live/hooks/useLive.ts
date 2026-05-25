import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { liveService } from '../services/liveService'

export function useLiveStreams() {
  return useQuery({
    queryKey: ['live-streams'],
    queryFn: () => liveService.getLiveStreams(),
    refetchInterval: 30000,
  })
}

export function useLiveStream(id: number) {
  return useQuery({
    queryKey: ['live-stream', id],
    queryFn: () => liveService.getLiveStream(id),
    enabled: !!id,
    refetchInterval: 15000,
  })
}

export function useCreateLiveStream() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { title: string; description?: string; audience?: string }) => liveService.createLiveStream(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['live-streams'] }),
  })
}

export function useStartLive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => liveService.startLive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['live-streams'] }),
  })
}

export function useEndLive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => liveService.endLive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['live-streams'] }),
  })
}

export function useRooms() {
  return useQuery({
    queryKey: ['video-rooms'],
    queryFn: () => liveService.getRooms(),
    refetchInterval: 15000,
  })
}

export function useRoom(id: number) {
  return useQuery({
    queryKey: ['video-room', id],
    queryFn: () => liveService.getRoom(id),
    enabled: !!id,
  })
}

export function useCreateRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { name: string; description?: string; scheduled_at?: string; max_participants?: number; participant_ids?: number[] }) => liveService.createRoom(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['video-rooms'] }),
  })
}

export function useJoinRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => liveService.joinRoom(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['video-rooms'] }),
  })
}

export function useLeaveRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => liveService.leaveRoom(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['video-rooms'] }),
  })
}

export function useEndRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => liveService.endRoom(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['video-rooms'] }),
  })
}
