import { classifyCookies, NON_ESSENTIAL_CATEGORIES } from './cookieClassifier'
import type { ComplianceBreach, ParsedCookie, RawScanPayload, ScanResult } from '../types'

function findPreConsentBreaches(
  cookies: ParsedCookie[],
  consentGiven: boolean,
  bannerVisible: boolean,
): ComplianceBreach[] {
  const breaches: ComplianceBreach[] = []

  if (consentGiven) {
    return breaches
  }

  const nonEssential = cookies.filter((cookie) =>
    NON_ESSENTIAL_CATEGORIES.includes(cookie.category),
  )

  if (nonEssential.length > 0) {
    breaches.push({
      type: 'non_essential_before_consent',
      severity: 'high',
      message:
        'Non-essential cookies were set before the user gave consent. Under GDPR, analytics and marketing cookies require explicit opt-in.',
      cookies: nonEssential.map((c) => c.name),
    })
  }

  const tracking = cookies.filter(
    (c) => c.category === 'analytics' || c.category === 'marketing',
  )

  if (tracking.length > 0) {
    breaches.push({
      type: 'pre_consent_tracking',
      severity: 'high',
      message:
        'Tracking cookies (analytics or advertising) are present before consent was given.',
      cookies: tracking.map((c) => c.name),
    })
  }

  const thirdParty = cookies.filter(
    (c) =>
      c.isThirdParty &&
      c.category !== 'essential' &&
      c.category !== 'functional',
  )

  if (thirdParty.length > 0 && !consentGiven) {
    breaches.push({
      type: 'third_party_tracking',
      severity: bannerVisible ? 'high' : 'medium',
      message: bannerVisible
        ? 'Third-party tracking cookies are active while the consent banner is still visible.'
        : 'Third-party tracking cookies are set without recorded consent.',
      cookies: thirdParty.map((c) => c.name),
    })
  }

  return breaches
}

export function analyzeCompliance(payload: RawScanPayload): ScanResult {
  const cookies = classifyCookies(payload.cookies)
  const breaches = findPreConsentBreaches(
    cookies,
    payload.consentGiven,
    payload.bannerVisible,
  )

  return {
    url: payload.url,
    scannedAt: payload.scannedAt,
    cookies,
    bannerVisible: payload.bannerVisible,
    consentGiven: payload.consentGiven,
    breaches,
    isCompliant: breaches.length === 0,
  }
}
