import type { CookieCategory, ParsedCookie } from '../types'

interface CookieRule {
  pattern: RegExp
  category: CookieCategory
  description: string
  isThirdParty?: boolean
}

const COOKIE_RULES: CookieRule[] = [
  // Essential
  { pattern: /^PHPSESSID$/i, category: 'essential', description: 'PHP session identifier' },
  { pattern: /^JSESSIONID$/i, category: 'essential', description: 'Java session identifier' },
  { pattern: /^ASP\.NET_SessionId$/i, category: 'essential', description: 'ASP.NET session identifier' },
  { pattern: /^connect\.sid$/i, category: 'essential', description: 'Express session identifier' },
  { pattern: /^csrf/i, category: 'essential', description: 'CSRF protection token' },
  { pattern: /^__Host-/i, category: 'essential', description: 'Secure host-only cookie' },
  { pattern: /^__Secure-/i, category: 'essential', description: 'Secure cookie prefix' },
  { pattern: /^wordpress_logged_in/i, category: 'essential', description: 'WordPress authentication' },
  { pattern: /^woocommerce_/i, category: 'essential', description: 'WooCommerce session' },
  { pattern: /^__cf_bm$/i, category: 'essential', description: 'Cloudflare bot management' },
  { pattern: /^cf_clearance$/i, category: 'essential', description: 'Cloudflare clearance' },

  // Consent / preference (functional, allowed before explicit marketing consent)
  { pattern: /cookieconsent/i, category: 'functional', description: 'Cookie consent preference' },
  { pattern: /^OptanonConsent$/i, category: 'functional', description: 'OneTrust consent record' },
  { pattern: /^OptanonAlertBoxClosed$/i, category: 'functional', description: 'OneTrust banner dismissed' },
  { pattern: /^CookieConsent$/i, category: 'functional', description: 'Cookie consent record' },
  { pattern: /^euconsent/i, category: 'functional', description: 'IAB EU consent string' },
  { pattern: /^didomi/i, category: 'functional', description: 'Didomi consent management' },
  { pattern: /^borlabs/i, category: 'functional', description: 'Borlabs cookie consent' },

  // Analytics
  { pattern: /^_ga$/i, category: 'analytics', description: 'Google Analytics user ID', isThirdParty: true },
  { pattern: /^_ga_/i, category: 'analytics', description: 'Google Analytics 4 property', isThirdParty: true },
  { pattern: /^_gid$/i, category: 'analytics', description: 'Google Analytics session', isThirdParty: true },
  { pattern: /^_gat/i, category: 'analytics', description: 'Google Analytics throttle', isThirdParty: true },
  { pattern: /^__utm/i, category: 'analytics', description: 'Google Analytics campaign', isThirdParty: true },
  { pattern: /^_hj/i, category: 'analytics', description: 'Hotjar analytics', isThirdParty: true },
  { pattern: /^_pk_/i, category: 'analytics', description: 'Matomo/Piwik analytics', isThirdParty: true },
  { pattern: /^mp_/i, category: 'analytics', description: 'Mixpanel analytics', isThirdParty: true },
  { pattern: /^amplitude/i, category: 'analytics', description: 'Amplitude analytics', isThirdParty: true },

  // Marketing / advertising
  { pattern: /^_fbp$/i, category: 'marketing', description: 'Facebook Pixel', isThirdParty: true },
  { pattern: /^_fbc$/i, category: 'marketing', description: 'Facebook click identifier', isThirdParty: true },
  { pattern: /^_gcl_/i, category: 'marketing', description: 'Google Ads conversion', isThirdParty: true },
  { pattern: /^IDE$/i, category: 'marketing', description: 'DoubleClick advertising', isThirdParty: true },
  { pattern: /^test_cookie$/i, category: 'marketing', description: 'DoubleClick test cookie', isThirdParty: true },
  { pattern: /^fr$/i, category: 'marketing', description: 'Facebook advertising', isThirdParty: true },
  { pattern: /^li_/i, category: 'marketing', description: 'LinkedIn advertising', isThirdParty: true },
  { pattern: /^_pin_/i, category: 'marketing', description: 'Pinterest tracking', isThirdParty: true },
  { pattern: /^_tt_/i, category: 'marketing', description: 'TikTok Pixel', isThirdParty: true },
  { pattern: /^hubspot/i, category: 'marketing', description: 'HubSpot tracking', isThirdParty: true },
  { pattern: /^__hstc$/i, category: 'marketing', description: 'HubSpot visitor tracking', isThirdParty: true },
  { pattern: /^_clck$/i, category: 'marketing', description: 'Microsoft Clarity', isThirdParty: true },
  { pattern: /^_clsk$/i, category: 'marketing', description: 'Microsoft Clarity session', isThirdParty: true },

  // Functional preferences
  { pattern: /^lang$/i, category: 'functional', description: 'Language preference' },
  { pattern: /^locale$/i, category: 'functional', description: 'Locale preference' },
  { pattern: /^theme$/i, category: 'functional', description: 'Theme preference' },
]

function matchRule(name: string): CookieRule | undefined {
  return COOKIE_RULES.find((rule) => rule.pattern.test(name))
}

export function classifyCookie(name: string, value: string): ParsedCookie {
  const rule = matchRule(name)

  if (rule) {
    return {
      name,
      value,
      category: rule.category,
      description: rule.description,
      isThirdParty: rule.isThirdParty ?? false,
    }
  }

  return {
    name,
    value,
    category: 'unknown',
    description: 'Unclassified cookie — review manually',
    isThirdParty: false,
  }
}

export function classifyCookies(
  cookies: Array<{ name: string; value: string }>,
): ParsedCookie[] {
  return cookies.map((cookie) => classifyCookie(cookie.name, cookie.value))
}

export const CATEGORY_LABELS: Record<CookieCategory, string> = {
  essential: 'Strictly Necessary',
  functional: 'Functional',
  analytics: 'Analytics',
  marketing: 'Marketing',
  unknown: 'Unknown',
}

export const NON_ESSENTIAL_CATEGORIES: CookieCategory[] = [
  'analytics',
  'marketing',
  'unknown',
]
