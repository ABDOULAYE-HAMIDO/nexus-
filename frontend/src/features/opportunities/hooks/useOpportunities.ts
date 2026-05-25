import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { opportunityService } from '../services/opportunityService'
import { JobOffer, JobAlert } from '../types'

export function useJobOffers(params?: Record<string, unknown>) {
  return useQuery({
    queryKey: ['opportunities', params],
    queryFn: () => opportunityService.getOffers(params),
  })
}

export function useJobOffer(id: number) {
  return useQuery({
    queryKey: ['opportunity', id],
    queryFn: () => opportunityService.getOffer(id),
    enabled: !!id,
  })
}

export function useSimilarOffers(offerId: number) {
  return useQuery({
    queryKey: ['opportunities', 'similar', offerId],
    queryFn: () => opportunityService.getOffers({ similar_to: offerId }),
    enabled: !!offerId,
  })
}

export function useCreateOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<JobOffer> & { logo?: File | null }) => opportunityService.createOffer(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  })
}

export function useApply() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ offerId, data }: { offerId: number; data: { cover_letter: string; cv_url?: string; portfolio_url?: string } }) =>
      opportunityService.apply(offerId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunity'] }),
  })
}

export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: () => opportunityService.getApplications(),
  })
}

export function useJobAlerts() {
  return useQuery({
    queryKey: ['job-alerts'],
    queryFn: () => opportunityService.getAlerts(),
  })
}

export function useCreateAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<JobAlert>) => opportunityService.createAlert(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-alerts'] }),
  })
}

export function useDeleteAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => opportunityService.deleteAlert(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-alerts'] }),
  })
}

export function useSaveOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (offerId: number) => opportunityService.saveOffer(offerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunity'] }),
  })
}

export function useUnsaveOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (offerId: number) => opportunityService.unsaveOffer(offerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunity'] }),
  })
}
