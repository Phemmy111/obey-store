'use server'

import { query } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { SiteContactSettings, DeliveryRate, BankDetails } from '@/lib/site-settings'
import { getCurrentAdminStore } from '@/lib/current-store'

async function upsertStoreSetting(storeId: string, key: string, value: unknown) {
  const updated = await query(
    `UPDATE settings SET value = $1::jsonb, updated_at = NOW()
     WHERE key = $2 AND store_id = $3 RETURNING key`,
    [JSON.stringify(value), key, storeId]
  )
  if (updated.length === 0) {
    await query(
      `INSERT INTO settings (store_id, key, value, updated_at)
       VALUES ($1, $2, $3::jsonb, NOW())`,
      [storeId, key, JSON.stringify(value)]
    )
  }
}

export async function saveSiteContactSettings(settings: SiteContactSettings) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    await upsertStoreSetting(store.id, 'site_contact', settings)

    revalidatePath('/', 'layout')
    revalidatePath('/contact')
    revalidatePath('/admin/settings')
    return { success: true }
  } catch (err: any) {
    console.error('saveSiteContactSettings error:', err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

export async function saveDeliveryRates(rates: DeliveryRate[]) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    const cleaned = rates
      .map((r) => ({
        state: r.state.trim(),
        feeKobo: Math.max(0, Math.round(Number(r.feeKobo) || 0)),
      }))
      .filter((r) => r.state !== '')

    await upsertStoreSetting(store.id, 'delivery_rates', cleaned)

    revalidatePath('/admin/settings')
    revalidatePath('/admin/delivery')
    revalidatePath('/checkout')
    return { success: true, rates: cleaned }
  } catch (err: any) {
    console.error('saveDeliveryRates error:', err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

export async function saveBankDetails(details: BankDetails) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    await upsertStoreSetting(store.id, 'bank_details', {
      bankName: details.bankName.trim(),
      accountName: details.accountName.trim(),
      accountNumber: details.accountNumber.trim(),
      instructions: details.instructions.trim(),
    })

    revalidatePath('/admin/settings')
    revalidatePath('/checkout')
    revalidatePath('/order-confirmed')
    return { success: true }
  } catch (err: any) {
    console.error('saveBankDetails error:', err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}

export interface StoreBrandingInput {
  name: string
  slug: string
  tagline: string
  logoUrl: string
  primaryColor: string
  whatsappNumber: string
  email: string
}

export async function saveStoreBranding(input: StoreBrandingInput) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    const name = input.name.trim()
    const slug = input.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)

    if (!name) return { success: false, error: 'Business name is required.' }
    if (!slug || slug.length < 2) {
      return { success: false, error: 'Subdomain must be at least 2 characters.' }
    }

    const reserved = new Set(['www', 'admin', 'api', 'app', 'onboarding', 'super-admin'])
    if (reserved.has(slug)) {
      return { success: false, error: `"${slug}" is reserved. Please choose another subdomain.` }
    }

    await query(
      `UPDATE stores
       SET name = $1,
           slug = $2,
           tagline = $3,
           logo_url = $4,
           primary_color = $5,
           whatsapp_number = $6,
           email = $7,
           updated_at = NOW()
       WHERE id = $8`,
      [
        name,
        slug,
        input.tagline.trim() || null,
        input.logoUrl.trim() || null,
        input.primaryColor.trim() || '#111827',
        input.whatsappNumber.trim() || null,
        input.email.trim() || null,
        store.id,
      ]
    )

    revalidatePath('/admin', 'layout')
    revalidatePath('/admin/settings')
    revalidatePath('/', 'layout')
    return { success: true, slug }
  } catch (err: any) {
    if (err?.code === '23505') {
      return { success: false, error: 'That subdomain is already taken. Try another one.' }
    }
    console.error('saveStoreBranding error:', err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}
