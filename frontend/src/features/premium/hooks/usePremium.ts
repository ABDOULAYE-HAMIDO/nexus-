import { useQuery, useMutation } from '@tanstack/react-query'
import { premiumService } from '../services/premiumService'

export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: () => premiumService.getPlans(),
  })
}

export function useSubscription() {
  return useQuery({
    queryKey: ['subscription'],
    queryFn: () => premiumService.getSubscription(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (plan: string) => premiumService.createCheckout(plan),
  })
}

export function useCreatePortal() {
  return useMutation({
    mutationFn: () => premiumService.createPortal(),
  })
}
