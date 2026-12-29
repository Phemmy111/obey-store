'use server'

import { revalidatePath } from 'next/cache'
import { query } from '@/lib/db'
import { getCurrentAdminStore } from '@/lib/current-store'
import type { HeroAnimationStyle, HeroSettings } from '@/lib/site-settings'

const ALLOWED_ANIMATIONS: HeroAnimationStyle[] = ['mask', 'fade', 'slide', 'zoom']

export async function saveHeroSettings(input: Partial<HeroSettings>) {
  const store = await getCurrentAdminStore()
  if (!store) {
    return { error: 'Unauthorized or store not found.' }
  }

  const animationStyle: HeroAnimationStyle = ALLOWED_ANIMATIONS.includes(
    input.animationStyle as HeroAnimationStyle
  )
    ? (input.animationStyle as HeroAnimationStyle)
    : 'mask'

  const payload: HeroSettings = {
    eyebrow: (input.eyebrow ?? '').trim().slice(0, 80),
    headline: (input.headline ?? '').trim().slice(0, 200),
    subtext: (input.subtext ?? '').trim().slice(0, 400),
    ctaLabel: (input.ctaLabel ?? 'Shop Now').trim().slice(0, 60),
    ctaHref: (input.ctaHref ?? '/shop').trim().slice(0, 160),
    cta2Label: (input.cta2Label ?? '').trim().slice(0, 60),
    cta2Href: (input.cta2Href ?? '').trim().slice(0, 160),
    animationStyle,
  }

  try {
    const existing = await query<{ id: string }>(
      `SELECT id FROM settings WHERE key = 'hero_settings' AND store_id = $1 LIMIT 1`,
      [store.id]
    )
    if (existing.length > 0) {
      await query(
        `UPDATE settings SET value = $1::jsonb, updated_at = NOW() WHERE key = 'hero_settings' AND store_id = $2`,
        [JSON.stringify(payload), store.id]
      )
    } else {
      await query(
        `INSERT INTO settings (key, value, store_id) VALUES ('hero_settings', $1::jsonb, $2)`,
        [JSON.stringify(payload), store.id]
      )
    }
    revalidatePath('/admin/hero')
    revalidatePath('/')
    return { success: true }
  } catch (err: any) {
    console.error('Error saving hero settings:', err)
    return { error: err?.message || 'Failed to save hero settings.' }
  }
}
