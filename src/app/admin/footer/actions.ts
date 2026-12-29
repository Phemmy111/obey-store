'use server'

import { revalidatePath } from 'next/cache'
import { query } from '@/lib/db'
import { getCurrentAdminStore } from '@/lib/current-store'
import type { FooterSettings } from '@/lib/site-settings'

export async function saveFooterSettings(input: Partial<FooterSettings>) {
  const store = await getCurrentAdminStore()
  if (!store) {
    return { error: 'Unauthorized or store not found.' }
  }

  const payload: FooterSettings = {
    bio: (input.bio ?? '').trim().slice(0, 400),
    copyrightText: (input.copyrightText ?? '').trim().slice(0, 160),
    showSocials: Boolean(input.showSocials),
    showWhatsapp: Boolean(input.showWhatsapp),
  }

  try {
    const existing = await query<{ key: string }>(
      `SELECT key FROM settings WHERE key = 'footer_settings' AND store_id = $1 LIMIT 1`,
      [store.id]
    )
    if (existing.length > 0) {
      await query(
        `UPDATE settings SET value = $1::jsonb, updated_at = NOW() WHERE key = 'footer_settings' AND store_id = $2`,
        [JSON.stringify(payload), store.id]
      )
    } else {
      await query(
        `INSERT INTO settings (key, value, store_id) VALUES ('footer_settings', $1::jsonb, $2)`,
        [JSON.stringify(payload), store.id]
      )
    }
    revalidatePath('/admin/footer')
    revalidatePath('/')
    return { success: true }
  } catch (err: any) {
    console.error('Error saving footer settings:', err)
    return { error: err?.message || 'Failed to save footer settings.' }
  }
}
