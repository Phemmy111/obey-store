'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function createDiscountCode(payload: {
  code: string
  type: string
  value: number
  min_order_kobo: number
  max_uses: number | null
  expires_at: string | null
}) {
  try {
    const data = await queryOne(
      `INSERT INTO discount_codes (code, type, value, min_order_kobo, max_uses, expires_at, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING *`,
      [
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
  await query('UPDATE discount_codes SET is_active = $1 WHERE id = $2', [!current, id])
  revalidatePath('/admin/discounts')
}

export async function deleteDiscountCode(id: string) {
  await query('DELETE FROM discount_codes WHERE id = $1', [id])
  revalidatePath('/admin/discounts')
}
