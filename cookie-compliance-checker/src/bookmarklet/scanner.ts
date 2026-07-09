/**
 * Builds a short bookmarklet that loads the hosted scanner script.
 * Keeps the bookmark URL under browser length limits (~2k).
 */
export function buildBookmarkletHref(appBase: string): string {
  const normalizedBase = appBase.replace(/\/$/, '')
  const loader = `(function(){var s=document.createElement('script');s.src='${normalizedBase}/scanner.js?t='+Date.now();(document.head||document.documentElement).appendChild(s);})();`
  return `javascript:${encodeURIComponent(loader)}`
}

export function getAppBaseUrl(): string {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${window.location.origin}${basePath}`
}
