import { auth } from '@clerk/nextjs/server'
import { headers } from 'next/headers'
import { getPrimaryStoreForOwner, getStoreBySlug, type Store } from '@/lib/stores'

/**
 * Returns the active storefront based on the `x-store-slug` header set by middleware.
 * Returns `null` when visiting the Obey Store root domain (no subdomain).
 */
export async function getCurrentStorefront(): Promise<Store | null> {
  const headerStore = await headers()
  const slug = headerStore.get('x-store-slug')
  if (!slug) return null
  return getStoreBySlug(slug)
}

/**
 * Returns the URL prefix for the active storefront (`""` on subdomains, `"/store/<slug>"` on path-based Vercel URLs).
 */
export async function getCurrentStoreBasePath(): Promise<string> {
  const headerStore = await headers()
  return headerStore.get('x-store-base-path') || ''
}

/**
 * Returns the currently signed-in owner's store for `/admin` dashboard pages and actions.
 * Returns `null` if unauthenticated or if the user hasn't completed `/onboarding`.
 */
export async function getCurrentAdminStore(): Promise<Store | null> {
  const { userId } = await auth()
  if (!userId) return null
  return getPrimaryStoreForOwner(userId)
}
