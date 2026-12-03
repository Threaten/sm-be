import type { ServerProps } from 'payload'

import React from 'react'

import { isSuperAdmin } from '@/access'

import { MobileNavScroll } from '../MobileNavScroll'
import { SeoNavGroup } from './SeoNavGroup'

/**
 * Sidebar "SEO" group (after the other groups), for every logged-in admin user, plus the phone menu scroll helper.
 * Rankings (live Search Console data) is listed for super admins only.
 */
export function SeoNav({ user }: ServerProps) {
  return user ? (
    <>
      <SeoNavGroup rankings={isSuperAdmin(user)} />
      <MobileNavScroll />
    </>
  ) : null
}
