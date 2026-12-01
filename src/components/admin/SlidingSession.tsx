'use client'

import { useAuth } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

import { SESSION_SECONDS } from '@/collections/Users/session'

/** Renew at most once an hour, so a busy editor doesn't hit refresh-token on every click. */
const RENEW_AFTER_MS = 60 * 60 * 1000

/**
 * Sliding sign-in: a CMS login lasts SESSION_SECONDS (7 days) from the last visit.
 * Payload's own admin only refreshes the token a few minutes before it expires,
 * so a 7-day token would still end 7 days after login however often someone comes back.
 * Here, whenever a signed-in user opens or returns to the admin (page load, navigation,
 * switching back to the tab) and the token is over an hour old, it is renewed for
 * another full 7 days. Someone who stays away for 7 days is signed out as usual.
 */
export function SlidingSession({ children }: { children?: React.ReactNode }) {
  const { refreshCookieAsync, tokenExpirationMs, user } = useAuth()
  const pathname = usePathname()
  const renewing = useRef(false)

  useEffect(() => {
    const renewIfStale = () => {
      if (!user || !tokenExpirationMs || renewing.current) return
      if (document.visibilityState === 'hidden') return
      const issuedAgoMs = SESSION_SECONDS * 1000 - (tokenExpirationMs - Date.now())
      if (issuedAgoMs < RENEW_AFTER_MS) return
      renewing.current = true
      void refreshCookieAsync().finally(() => {
        renewing.current = false
      })
    }
    renewIfStale()
    document.addEventListener('visibilitychange', renewIfStale)
    window.addEventListener('focus', renewIfStale)
    return () => {
      document.removeEventListener('visibilitychange', renewIfStale)
      window.removeEventListener('focus', renewIfStale)
    }
  }, [pathname, refreshCookieAsync, tokenExpirationMs, user])

  return <>{children}</>
}
