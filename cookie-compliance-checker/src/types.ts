export type CookieCategory =
  | 'essential'
  | 'functional'
  | 'analytics'
  | 'marketing'
  | 'unknown'

export interface ParsedCookie {
  name: string
  value: string
  category: CookieCategory
  description: string
  isThirdParty: boolean
}

export interface ScanResult {
  url: string
  scannedAt: string
  cookies: ParsedCookie[]
  bannerVisible: boolean
  consentGiven: boolean
  breaches: ComplianceBreach[]
  isCompliant: boolean
}

export interface ComplianceBreach {
  type: 'pre_consent_tracking' | 'non_essential_before_consent' | 'third_party_tracking'
  severity: 'high' | 'medium' | 'low'
  message: string
  cookies: string[]
}

export interface RawScanPayload {
  type: 'COOKIE_SCAN_RESULT'
  url: string
  cookies: Array<{ name: string; value: string }>
  bannerVisible: boolean
  consentGiven: boolean
  scannedAt: string
}
