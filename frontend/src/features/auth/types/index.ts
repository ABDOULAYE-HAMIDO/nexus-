export interface TwoFAStatus {
  enabled: boolean
  has_secret: boolean
}

export interface TwoFASetup {
  secret: string
  provisioning_uri: string
  qr_code_svg: string
}

export interface TwoFAVerify {
  code: string
}

export interface TwoFADisable {
  code: string
}

export interface SocialProvider {
  provider: 'google' | 'github' | 'linkedin'
  linked: boolean
}

export interface SocialProvidersResponse {
  providers: SocialProvider[]
}

export interface SocialLinkPayload {
  access_token: string
}
