'use server'

import { query } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { SiteContactSettings, DeliveryRate, BankDetails } from '@/lib/site-settings'

export async function saveSiteContactSettings(settings: SiteContactSettings) {
  try {
    await query(
      `INSERT INTO settings (key, value, updated_at)
       VALUES ('site_contact', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(settings)]
    )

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
    const cleaned = rates
      .map((r) => ({
        state: r.state.trim(),
        feeKobo: Math.max(0, Math.round(Number(r.feeKobo) || 0)),
      }))
      .filter((r) => r.state !== '')

    await query(
      `INSERT INTO settings (key, value, updated_at)
       VALUES ('delivery_rates', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(cleaned)]
    )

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
    await query(
      `INSERT INTO settings (key, value, updated_at)
       VALUES ('bank_details', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify({
        bankName: details.bankName.trim(),
        accountName: details.accountName.trim(),
        accountNumber: details.accountNumber.trim(),
        instructions: details.instructions.trim(),
      })]
    )

    revalidatePath('/admin/settings')
    revalidatePath('/checkout')
    revalidatePath('/order-confirmed')
    return { success: true }
  } catch (err: any) {
    console.error('saveBankDetails error:', err)
    return { success: false, error: err.message || 'Unknown error' }
  }
}


