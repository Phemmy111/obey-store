'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function getMediaSliders() {
  try {
    const row = await queryOne<{ value: unknown }>(
      `SELECT value FROM settings WHERE key = 'media_sliders' LIMIT 1`
    )
    return row?.value ?? []
  } catch (err) {
    console.error('getMediaSliders error:', err)
    return []
  }
}

export async function saveMediaSliders(sliders: any) {
  try {
    await query(
      `INSERT INTO settings (key, value, updated_at)
       VALUES ('media_sliders', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(sliders)]
    )

    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Unknown error' }
  }
}
