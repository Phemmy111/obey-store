'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getCurrentAdminStore } from '@/lib/current-store'

export async function getMediaSliders() {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return []
    const row = await queryOne<{ value: unknown }>(
      `SELECT value FROM settings WHERE key = 'media_sliders' AND store_id = $1 LIMIT 1`,
      [store.id]
    )
    return row?.value ?? []
  } catch (err) {
    console.error('getMediaSliders error:', err)
    return []
  }
}

export async function saveMediaSliders(sliders: any) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    const updated = await query(
      `UPDATE settings SET value = $1::jsonb, updated_at = NOW()
       WHERE key = 'media_sliders' AND store_id = $2 RETURNING key`,
      [JSON.stringify(sliders), store.id]
    )
    if (updated.length === 0) {
      await query(
        `INSERT INTO settings (store_id, key, value, updated_at)
         VALUES ($1, 'media_sliders', $2::jsonb, NOW())`,
        [store.id, JSON.stringify(sliders)]
      )
    }

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Unknown error' }
  }
}
