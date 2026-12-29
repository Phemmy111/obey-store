'use server'

import { auth } from '@clerk/nextjs/server'
import { query, queryOne } from '@/lib/db'

export async function fetchUserCart() {
  const { userId } = await auth()
  if (!userId) return null

  const data = await queryOne<{ items: any[] }>(
    'SELECT items FROM user_carts WHERE user_id = $1 LIMIT 1',
    [userId]
  )
  return data?.items || null
}

export async function saveUserCart(items: any[]) {
  const { userId } = await auth()
  if (!userId) return false

  await query(
    `INSERT INTO user_carts (user_id, items, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (user_id) DO UPDATE SET items = $2::jsonb, updated_at = NOW()`,
    [userId, JSON.stringify(items)]
  )

  return true
}
