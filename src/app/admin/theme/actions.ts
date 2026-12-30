'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { query } from '@/lib/db'
import { getCurrentAdminStore } from '@/lib/current-store'
import {
  DEFAULT_THEME_SETTINGS,
  type FontStyleId,
  type LayoutTemplateId,
  type RadiusStyleId,
  type ThemeSettings,
} from '@/lib/theme-presets'

const HEX_RE = /^#[0-9a-fA-F]{6}$/
const cleanHex = (val: unknown, fallback: string) =>
  typeof val === 'string' && HEX_RE.test(val.trim()) ? val.trim().toUpperCase() : fallback

const LAYOUT_IDS: LayoutTemplateId[] = ['editorial', 'minimal', 'streetwear', 'boutique', 'luxury-dark']
const FONT_IDS: FontStyleId[] = ['editorial', 'modern', 'bold']
const RADIUS_IDS: RadiusStyleId[] = ['sharp', 'soft', 'rounded']

export async function saveThemeSettings(input: Partial<ThemeSettings>) {
  const store = await getCurrentAdminStore()
  if (!store) {
    return { error: 'Unauthorized or store not found.' }
  }

  const payload: ThemeSettings = {
    paletteId: typeof input.paletteId === 'string' ? input.paletteId.slice(0, 40) : 'custom',
    primaryColor: cleanHex(input.primaryColor, DEFAULT_THEME_SETTINGS.primaryColor),
    accentColor: cleanHex(input.accentColor, DEFAULT_THEME_SETTINGS.accentColor),
    backgroundColor: cleanHex(input.backgroundColor, DEFAULT_THEME_SETTINGS.backgroundColor),
    surfaceColor: cleanHex(input.surfaceColor, DEFAULT_THEME_SETTINGS.surfaceColor),
    textColor: cleanHex(input.textColor, DEFAULT_THEME_SETTINGS.textColor),
    darkBgColor: cleanHex(input.darkBgColor, DEFAULT_THEME_SETTINGS.darkBgColor),
    layoutId: LAYOUT_IDS.includes(input.layoutId as LayoutTemplateId)
      ? (input.layoutId as LayoutTemplateId)
      : 'editorial',
    fontStyle: FONT_IDS.includes(input.fontStyle as FontStyleId)
      ? (input.fontStyle as FontStyleId)
      : 'editorial',
    radiusStyle: RADIUS_IDS.includes(input.radiusStyle as RadiusStyleId)
      ? (input.radiusStyle as RadiusStyleId)
      : 'sharp',
  }

  try {
    const existing = await query<{ key: string }>(
      `SELECT key FROM settings WHERE key = 'theme_settings' AND store_id = $1 LIMIT 1`,
      [store.id]
    )
    if (existing.length > 0) {
      await query(
        `UPDATE settings SET value = $1::jsonb, updated_at = NOW() WHERE key = 'theme_settings' AND store_id = $2`,
        [JSON.stringify(payload), store.id]
      )
    } else {
      await query(
        `INSERT INTO settings (key, value, store_id) VALUES ('theme_settings', $1::jsonb, $2)`,
        [JSON.stringify(payload), store.id]
      )
    }

    // Keep stores.primary_color aligned with the chosen theme primary color
    await query(`UPDATE stores SET primary_color = $1, updated_at = NOW() WHERE id = $2`, [
      payload.primaryColor,
      store.id,
    ])

    revalidateTag(`store:${store.id}`)
    revalidatePath('/admin/theme')
    revalidatePath(`/store/${store.slug}`)
    revalidatePath(`/store/${store.slug}/shop`)
    revalidatePath('/')
    revalidatePath('/shop')
    return { success: true }
  } catch (err: any) {
    console.error('Error saving theme settings:', err)
    return { error: err?.message || 'Failed to save theme settings.' }
  }
}
