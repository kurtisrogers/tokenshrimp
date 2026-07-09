import { useEffect, useState } from 'react'

function detectMobile(): boolean {
  const touchDevice = window.matchMedia('(pointer: coarse)').matches
  const narrowScreen = window.matchMedia('(max-width: 768px)').matches
  const mobileUserAgent = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)
  return mobileUserAgent || (touchDevice && narrowScreen)
}

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const update = () => setIsMobile(detectMobile())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return isMobile
}
