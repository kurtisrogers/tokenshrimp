import type { CookieCategory } from '../types'
import { CATEGORY_LABELS } from '../gdpr/cookieClassifier'

const CATEGORY_COLORS: Record<CookieCategory, string> = {
  essential: 'badge-essential',
  functional: 'badge-functional',
  analytics: 'badge-analytics',
  marketing: 'badge-marketing',
  unknown: 'badge-unknown',
}

interface CookieTableProps {
  cookies: Array<{
    name: string
    value: string
    category: CookieCategory
    description: string
    isThirdParty: boolean
  }>
  breachCookieNames: Set<string>
}

export function CookieTable({ cookies, breachCookieNames }: CookieTableProps) {
  if (cookies.length === 0) {
    return <p className="empty-state">No cookies detected at scan time.</p>
  }

  return (
    <div className="table-wrapper">
      <table className="cookie-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Third Party</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {cookies.map((cookie) => {
            const isBreach = breachCookieNames.has(cookie.name)
            return (
              <tr key={cookie.name} className={isBreach ? 'row-breach' : ''}>
                <td>
                  <code>{cookie.name}</code>
                  <span className="cookie-value" title={cookie.value}>
                    {truncate(cookie.value, 40)}
                  </span>
                </td>
                <td>
                  <span className={`badge ${CATEGORY_COLORS[cookie.category]}`}>
                    {CATEGORY_LABELS[cookie.category]}
                  </span>
                </td>
                <td>{cookie.description}</td>
                <td>{cookie.isThirdParty ? 'Yes' : 'No'}</td>
                <td>
                  {isBreach ? (
                    <span className="status-breach">Pre-consent violation</span>
                  ) : (
                    <span className="status-ok">OK</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value
  return `${value.slice(0, max)}…`
}
