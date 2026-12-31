import { query, queryOne } from '@/lib/db'

export interface Store {
  id: string
  owner_id: string
  slug: string
  name: string
  tagline: string | null
  logo_url: string | null
  primary_color: string
  whatsapp_number: string | null
  email: string | null
  currency: string
  template_id: string
  is_active: boolean
  created_at: string
  updated_at: string
}

const RESERVED_SLUGS = new Set([
  'www',
  'app',
  'api',
  'admin',
  'dashboard',
  'onboarding',
  'auth',
  'login',
  'signup',
  'sign-in',
  'sign-up',
  'support',
  'help',
  'blog',
  'docs',
  'status',
  'mail',
  'obey',
  'obeystore',
])

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export function isValidSlug(slug: string): boolean {
  if (!slug || slug.length < 3 || slug.length > 48) return false
  if (RESERVED_SLUGS.has(slug)) return false
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
}

export async function getStoreBySlug(slug: string): Promise<Store | null> {
  return queryOne<Store>(
    `SELECT * FROM public.stores WHERE slug = $1 AND is_active = true LIMIT 1`,
    [slug.toLowerCase()]
  )
}

export async function getStoreById(id: string): Promise<Store | null> {
  return queryOne<Store>(
    `SELECT * FROM public.stores WHERE id = $1 LIMIT 1`,
    [id]
  )
}

export async function getStoresByOwner(ownerId: string): Promise<Store[]> {
  return query<Store>(
    `SELECT * FROM public.stores WHERE owner_id = $1 ORDER BY created_at DESC`,
    [ownerId]
  )
}

export async function getPrimaryStoreForOwner(ownerId: string): Promise<Store | null> {
  return queryOne<Store>(
    `SELECT * FROM public.stores WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1`,
    [ownerId]
  )
}

export async function relinkStoreOwnerByEmail(
  email: string,
  newOwnerId: string
): Promise<Store | null> {
  const normalized = email.trim().toLowerCase()
  if (!normalized || !newOwnerId) return null

  const store = await queryOne<Store>(
    `SELECT * FROM public.stores WHERE LOWER(TRIM(email)) = $1 ORDER BY created_at ASC LIMIT 1`,
    [normalized]
  )
  if (!store) return null

  if (store.owner_id !== newOwnerId) {
    const updated = await queryOne<Store>(
      `UPDATE public.stores SET owner_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [newOwnerId, store.id]
    )
    return updated ?? { ...store, owner_id: newOwnerId }
  }

  return store
}
