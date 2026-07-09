import { useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'

interface ScanInstructionsProps {
  bookmarkletHref: string
  isWaiting: boolean
}

export function ScanInstructions({ bookmarkletHref, isWaiting }: ScanInstructionsProps) {
  const [copied, setCopied] = useState(false)
  const isMobile = useIsMobile()

  const copyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletHref)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this bookmarklet URL:', bookmarkletHref)
    }
  }

  return (
    <section className="instructions-panel">
      <h3>How to scan</h3>

      {isMobile ? (
        <MobileInstructions onCopy={copyBookmarklet} />
      ) : (
        <DesktopInstructions />
      )}

      <div className="bookmarklet-area">
        {!isMobile && (
          <>
            <a
              className="btn btn-bookmarklet"
              href={bookmarkletHref}
              onClick={(event) => event.preventDefault()}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/uri-list', bookmarkletHref)
                event.dataTransfer.setData('text/plain', bookmarkletHref)
              }}
              draggable
            >
              Cookie Scan
            </a>
            <p className="bookmarklet-hint">Drag this to your bookmarks bar</p>
          </>
        )}
        <button
          type="button"
          className={`btn ${isMobile ? 'btn-primary' : 'btn-secondary'} btn-copy`}
          onClick={copyBookmarklet}
        >
          {copied ? 'Copied!' : 'Copy bookmarklet'}
        </button>
      </div>

      {isWaiting && (
        <div className="waiting-banner">
          <div className="spinner" aria-hidden="true" />
          <p>
            Waiting for scan results… Switch to the target site tab and run your
            <strong> Cookie Scan </strong>
            bookmark <strong>before</strong> accepting cookies.
          </p>
        </div>
      )}

      <details className="technical-note">
        <summary>Why a bookmarklet?</summary>
        <p>
          Browsers block websites from reading cookies on other domains (same-origin policy).
          The bookmarklet loads a small scanner script on the site you are testing, so it can
          inspect cookies at the moment before consent — exactly when GDPR violations occur.
        </p>
      </details>
    </section>
  )
}

interface CopyHandlerProps {
  onCopy: () => void
}

function DesktopInstructions() {
  return (
    <ol className="instruction-steps">
      <li>
        <strong>Install the scanner bookmarklet</strong> — drag the button below to your
        bookmarks bar, or click &quot;Copy bookmarklet&quot; and create a bookmark manually.
      </li>
      <li>
        <strong>Enter a URL and click &quot;Start Scan&quot;</strong> — the site opens in a
        new tab.
      </li>
      <li>
        <strong>Before accepting cookies</strong>, click the bookmarklet on that tab to
        capture cookies and check for violations.
      </li>
    </ol>
  )
}

function MobileInstructions({ onCopy }: CopyHandlerProps) {
  return (
    <>
      <div className="mobile-notice">
        <p>
          Mobile scanning is possible but takes a few extra steps. Desktop is easier.
          You can still use <strong>Try demo</strong> here on any device.
        </p>
      </div>

      <p className="mobile-platform-label">iPhone / iPad (Safari)</p>
      <ol className="instruction-steps">
        <li>
          Tap <button type="button" className="inline-btn" onClick={onCopy}>Copy bookmarklet</button> above.
        </li>
        <li>Bookmark this page (Share → Add Bookmark).</li>
        <li>Open your bookmarks, tap Edit, select that bookmark, and paste the copied URL into the URL field.</li>
        <li>Name it &quot;Cookie Scan&quot; and save.</li>
        <li>Visit the site to test in Safari, then tap the bookmark <strong>before</strong> accepting cookies.</li>
      </ol>

      <p className="mobile-platform-label">Android (Chrome)</p>
      <ol className="instruction-steps">
        <li>
          Tap <button type="button" className="inline-btn" onClick={onCopy}>Copy bookmarklet</button> above.
        </li>
        <li>Bookmark any page (⋮ → star icon).</li>
        <li>Open Bookmarks → ⋮ → Edit, pick the bookmark, and replace its URL with the copied text.</li>
        <li>Visit the site to test, then tap the bookmark <strong>before</strong> accepting cookies.</li>
      </ol>

      <p className="mobile-limitation">
        In-app browsers (Instagram, Facebook, etc.) usually block bookmarklets — open the site in
        Safari or Chrome instead.
      </p>
    </>
  )
}
