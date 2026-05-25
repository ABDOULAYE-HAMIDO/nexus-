export type PlanId = 'free' | 'premium_monthly' | 'premium_yearly' | 'organization_monthly' | 'organization_yearly'

export interface Plan {
  id: PlanId
  name: string
  price: number
  interval?: 'month' | 'year'
  features: string[]
}

export interface CheckoutResponse {
  checkout_url: string
}

export interface PortalResponse {
  portal_url: string
}
