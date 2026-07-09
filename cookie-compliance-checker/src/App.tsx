import { useMemo } from 'react'
import { ScanInstructions } from './components/ScanInstructions'
import { ScanResults } from './components/ScanResults'
import { UrlInput } from './components/UrlInput'
import { useScanSession } from './hooks/useScanSession'
import './App.css'

function App() {
  const { result, isWaiting, startScan, loadDemo, reset } = useScanSession()
  const bookmarkletHref = useMemo(
    () => `javascript:${encodeURIComponent(getBookmarkletScript())}`,
    [],
  )

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo-mark" aria-hidden="true">
          🍪
        </div>
        <div>
          <h1>Cookie Compliance Checker</h1>
          <p className="tagline">
            Detect GDPR violations — cookies set before user consent
          </p>
        </div>
      </header>

      <main className="app-main">
        {!result ? (
          <>
            <UrlInput
              onSubmit={startScan}
              onDemo={loadDemo}
              disabled={isWaiting}
            />
            <ScanInstructions
              bookmarkletHref={bookmarkletHref}
              isWaiting={isWaiting}
            />
          </>
        ) : (
          <ScanResults result={result} onReset={reset} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          This tool checks for common GDPR issues. It is not legal advice — consult a
          privacy professional for compliance audits.
        </p>
      </footer>
    </div>
  )
}

function getBookmarkletScript(): string {
  const appOrigin = typeof window !== 'undefined' ? window.location.origin : ''
  return `
(function() {
  var APP_ORIGIN = ${JSON.stringify(appOrigin)};

  function parseCookies() {
    if (!document.cookie) return [];
    return document.cookie.split(';').map(function(c) {
      var parts = c.trim().split('=');
      return { name: parts[0], value: parts.slice(1).join('=') };
    }).filter(function(c) { return c.name; });
  }

  var BANNER_SELECTORS = [
    '#onetrust-banner-sdk', '#onetrust-consent-sdk', '#CybotCookiebotDialog',
    '#cookiebanner', '#cookie-banner', '#cookie-notice', '#cookiescript_injected',
    '.cc-window', '.cookie-banner', '.cookie-notice', '.cookie-consent', '.gdpr-banner',
    '[class*="cookie-banner"]', '[class*="cookie-consent"]',
    '[id*="cookie-consent"]', '[id*="cookie-banner"]'
  ];

  function isVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' &&
           style.opacity !== '0' && el.offsetWidth > 0 && el.offsetHeight > 0;
  }

  function detectBanner() {
    for (var i = 0; i < BANNER_SELECTORS.length; i++) {
      var elements = document.querySelectorAll(BANNER_SELECTORS[i]);
      for (var j = 0; j < elements.length; j++) {
        if (isVisible(elements[j])) return true;
      }
    }
    return false;
  }

  function detectConsent() {
    var cookies = parseCookies();
    var consentPatterns = /consent|cookiebot|onetrust|didomi|euconsent|borlabs/i;
    for (var i = 0; i < cookies.length; i++) {
      var c = cookies[i];
      if (consentPatterns.test(c.name)) {
        try {
          if (/^(1|true|yes|accepted|allow|granted)/i.test(c.value)) return true;
          if (decodeURIComponent(c.value).match(/accept|allow|granted|opt-in/i)) return true;
        } catch (e) {}
      }
    }
    return false;
  }

  var payload = {
    type: 'COOKIE_SCAN_RESULT',
    url: location.href,
    cookies: parseCookies(),
    bannerVisible: detectBanner(),
    consentGiven: detectConsent(),
    scannedAt: new Date().toISOString()
  };

  if (window.opener && !window.opener.closed) {
    window.opener.postMessage(payload, APP_ORIGIN);
    alert('Scan complete! Results sent to the Cookie Compliance Checker.');
  } else {
    var encoded = btoa(JSON.stringify(payload));
    location.href = APP_ORIGIN + '/?scan=' + encodeURIComponent(encoded);
  }
})();
`.trim()
}

export default App
