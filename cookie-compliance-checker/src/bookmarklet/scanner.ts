/**
 * Bookmarklet source — minified at runtime for drag-to-bookmarks bar.
 * Runs on the target website to capture cookies before consent is given.
 */
export function buildBookmarkletCode(appOrigin: string): string {
  const scannerScript = `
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
    '#onetrust-banner-sdk',
    '#onetrust-consent-sdk',
    '#CybotCookiebotDialog',
    '#cookiebanner',
    '#cookie-banner',
    '#cookie-notice',
    '#cookiescript_injected',
    '.cc-window',
    '.cookie-banner',
    '.cookie-notice',
    '.cookie-consent',
    '.gdpr-banner',
    '[class*="cookie-banner"]',
    '[class*="cookie-consent"]',
    '[id*="cookie-consent"]',
    '[id*="cookie-banner"]',
    '[aria-label*="cookie" i]',
    '[aria-label*="consent" i]'
  ];

  function isVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           style.opacity !== '0' &&
           el.offsetWidth > 0 &&
           el.offsetHeight > 0;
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
    var acceptPatterns = /^(1|true|yes|accepted|allow|granted|opt-in)/i;

    for (var i = 0; i < cookies.length; i++) {
      var c = cookies[i];
      if (consentPatterns.test(c.name)) {
        try {
          if (acceptPatterns.test(c.value) || c.value.indexOf('true') !== -1) {
            return true;
          }
          var decoded = decodeURIComponent(c.value);
          if (/accept|allow|granted|opt-in/i.test(decoded)) return true;
        } catch (e) {}
      }
    }

    var stored = [localStorage, sessionStorage];
    for (var s = 0; s < stored.length; s++) {
      try {
        for (var k = 0; k < stored[s].length; k++) {
          var key = stored[s].key(k);
          if (key && consentPatterns.test(key)) {
            var val = stored[s].getItem(key) || '';
            if (/accept|allow|granted|true|1/i.test(val)) return true;
          }
        }
      } catch (e) {}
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
    var returnUrl = APP_ORIGIN + '/?scan=' + encodeURIComponent(encoded);
    if (confirm('Scan complete! Return to Cookie Compliance Checker to view results?')) {
      location.href = returnUrl;
    }
  }
})();
`.trim()

  return `javascript:${encodeURIComponent(scannerScript)}`
}
