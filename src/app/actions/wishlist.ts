'use server'
import { query, queryOne } from '@/lib/db'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'

export async function getWishlist() {
  const { userId } = await auth()
  if (!userId) return []
  return await query(
    `SELECT w.product_id,
       json_build_object(
         'id', p.id,
         'name', p.name,
         'slug', p.slug,
         'price_kobo', p.price_kobo,
         'product_images', COALESCE(
           (SELECT json_agg(json_build_object('url', pi.url, 'is_primary', pi.is_primary))
            FROM product_media pi WHERE pi.product_id = p.id),
           '[]'::json
         )
       ) AS products
     FROM wishlists w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = $1`,
    [userId]
  )
}

export async function toggleWishlist(productId: string) {
  const { userId } = await auth()
  if (!userId) return { success: false, error: 'Not logged in' }
  const existing = await queryOne(
    'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2 LIMIT 1',
    [userId, productId]
  )
  if (existing) {
    await query('DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2', [userId, productId])
    revalidatePath('/wishlist')
    return { success: true, action: 'removed' }
  } else {
    await query('INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2)', [userId, productId])
    revalidatePath('/wishlist')
    return { success: true, action: 'added' }
  }
}

export async function isWishlisted(productId: string) {
  const { userId } = await auth()
  if (!userId) return false
  const data = await queryOne(
    'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2 LIMIT 1',
    [userId, productId]
  )
  return !!data
}
