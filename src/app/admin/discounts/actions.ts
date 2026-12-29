'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getCurrentAdminStore } from '@/lib/current-store'

export async function createDiscountCode(payload: {
  code: string
  type: string
  value: number
  min_order_kobo: number
  max_uses: number | null
  expires_at: string | null
}) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    const data = await queryOne(
      `INSERT INTO discount_codes (store_id, code, type, value, min_order_kobo, max_uses, expires_at, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true)
       RETURNING *`,
      [
        store.id,
        payload.code.toUpperCase().trim(),
        payload.type,
        payload.value,
        payload.min_order_kobo,
        payload.max_uses,
        payload.expires_at,
      ]
    )
    revalidatePath('/admin/discounts')
    return { success: true, data }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function toggleDiscountCode(id: string, current: boolean) {
  const store = await getCurrentAdminStore()
  if (!store) return
  await query(
    'UPDATE discount_codes SET is_active = $1 WHERE id = $2 AND store_id = $3',
    [!current, id, store.id]
  )
  revalidatePath('/admin/discounts')
}

export async function deleteDiscountCode(id: string) {
  const store = await getCurrentAdminStore()
  if (!store) return
  await query('DELETE FROM discount_codes WHERE id = $1 AND store_id = $2', [id, store.id])
  revalidatePath('/admin/discounts')
}
