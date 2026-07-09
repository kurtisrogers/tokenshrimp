(function () {
  'use strict';

  var script = document.currentScript;
  if (!script || !script.src) {
    alert('Cookie Compliance Checker: could not determine app URL.');
    return;
  }

  var appBase = script.src.replace(/\/scanner\.js(\?.*)?$/, '');
  var appOrigin;

  try {
    appOrigin = new URL(appBase).origin;
  } catch (error) {
    alert('Cookie Compliance Checker: invalid app URL.');
    return;
  }

  function parseCookies() {
    if (!document.cookie) return [];
    return document.cookie.split(';').map(function (cookiePart) {
      var parts = cookiePart.trim().split('=');
      return { name: parts[0], value: parts.slice(1).join('=') };
    }).filter(function (cookie) {
      return cookie.name;
    });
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
    '[id*="cookie-banner"]'
  ];

  function isVisible(element) {
    if (!element) return false;
    var style = window.getComputedStyle(element);
    return style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0' &&
      element.offsetWidth > 0 &&
      element.offsetHeight > 0;
  }

  function detectBanner() {
    for (var i = 0; i < BANNER_SELECTORS.length; i++) {
      try {
        var elements = document.querySelectorAll(BANNER_SELECTORS[i]);
        for (var j = 0; j < elements.length; j++) {
          if (isVisible(elements[j])) return true;
        }
      } catch (error) {
        // Skip invalid selectors on older browsers.
      }
    }
    return false;
  }

  function detectConsent() {
    var cookies = parseCookies();
    var consentPattern = /consent|cookiebot|onetrust|didomi|euconsent|borlabs/i;

    for (var i = 0; i < cookies.length; i++) {
      var cookie = cookies[i];
      if (!consentPattern.test(cookie.name)) continue;

      try {
        if (/^(1|true|yes|accepted|allow|granted|opt-in)/i.test(cookie.value)) {
          return true;
        }
        var decoded = decodeURIComponent(cookie.value);
        if (/accept|allow|granted|opt-in/i.test(decoded)) return true;
      } catch (error) {
        // Ignore malformed cookie values.
      }
    }

    var stores = [localStorage, sessionStorage];
    for (var s = 0; s < stores.length; s++) {
      try {
        var store = stores[s];
        for (var k = 0; k < store.length; k++) {
          var key = store.key(k);
          if (!key || !consentPattern.test(key)) continue;
          var value = store.getItem(key) || '';
          if (/accept|allow|granted|true|1|opt-in/i.test(value)) return true;
        }
      } catch (error) {
        // Storage may be blocked on some sites.
      }
    }

    return false;
  }

  function encodePayload(payload) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  }

  function sendResults() {
    var payload = {
      type: 'COOKIE_SCAN_RESULT',
      url: location.href,
      cookies: parseCookies(),
      bannerVisible: detectBanner(),
      consentGiven: detectConsent(),
      scannedAt: new Date().toISOString()
    };

    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage(payload, appOrigin);
        window.opener.focus();
        alert('Scan complete! Results sent to the Cookie Compliance Checker.');
        return;
      } catch (error) {
        // Fall through to redirect if opener messaging fails.
      }
    }

    var returnUrl = appBase + '/?scan=' + encodeURIComponent(encodePayload(payload));
    if (confirm('Scan complete! Return to Cookie Compliance Checker to view results?')) {
      location.href = returnUrl;
    }
  }

  try {
    sendResults();
  } catch (error) {
    alert('Cookie Compliance Checker scan failed: ' + (error && error.message ? error.message : 'unknown error'));
  }
})();
