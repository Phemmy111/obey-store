import { cache } from 'react'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cookies, headers } from 'next/headers'
import {
  getPrimaryStoreForOwner,
  getStoreById,
  getStoreBySlug,
  relinkStoreOwnerByEmail,
  type Store,
} from '@/lib/stores'

export const SUPER_ADMIN_STORE_COOKIE = 'obey_super_admin_store_id'
const DEFAULT_SUPER_ADMINS = ['femiadeleke2020@gmail.com']

export function isSuperAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  if (!normalized) return false
  const fromEnv = process.env.SUPER_ADMIN_EMAILS
  const list = fromEnv
    ? fromEnv.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
    : DEFAULT_SUPER_ADMINS
  return list.includes(normalized)
}

/**
 * Returns the active storefront based on the `x-store-slug` header set by middleware.
 * Returns `null` when visiting the Obey Store root domain (no subdomain).
 * Memoized per request with React cache() to avoid duplicate DB lookups across layout & page.
 */
export const getCurrentStorefront = cache(async (): Promise<Store | null> => {
  const headerStore = await headers()
  const slug = headerStore.get('x-store-slug')
  if (!slug) return null
  return getStoreBySlug(slug)
})

/**
 * Returns the URL prefix for the active storefront (`""` on subdomains, `"/store/<slug>"` on path-based Vercel URLs).
 */
export const getCurrentStoreBasePath = cache(async (): Promise<string> => {
  const headerStore = await headers()
  return headerStore.get('x-store-base-path') || ''
})

/**
 * Returns true if the current super admin has selected a store via the back-door cookie.
 */
export const isSuperAdminImpersonating = cache(async (): Promise<boolean> => {
  const { userId } = await auth()
  if (!userId) return false
  const cookieStore = await cookies()
  const impersonatedId = cookieStore.get(SUPER_ADMIN_STORE_COOKIE)?.value
  if (!impersonatedId) return false
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress || ''
  return isSuperAdminEmail(email)
})

/**
 * Returns the currently signed-in owner's store for `/admin` dashboard pages and actions.
 * If a super admin has entered a store via `/super-admin`, returns that store instead.
 * Memoized per request with React cache().
 */
export const getCurrentAdminStore = cache(async (): Promise<Store | null> => {
  const { userId } = await auth()
  if (!userId) return null

  const cookieStore = await cookies()
  const impersonatedId = cookieStore.get(SUPER_ADMIN_STORE_COOKIE)?.value
  if (impersonatedId) {
    const user = await currentUser()
    const email = user?.emailAddresses?.[0]?.emailAddress || ''
    if (isSuperAdminEmail(email)) {
      const store = await getStoreById(impersonatedId)
      if (store) return store
    }
  }

  const storeByOwner = await getPrimaryStoreForOwner(userId)
  if (storeByOwner) return storeByOwner

  // Auto-relink stores created under a previous Clerk environment (e.g. dev -> production)
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress || ''
  if (!email) return null
  return relinkStoreOwnerByEmail(email, userId)
})
