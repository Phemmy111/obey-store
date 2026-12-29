import { queryOne } from '@/lib/db'

export interface SiteContactSettings {
  instagramUrl: string
  instagramHandle: string
  tiktokUrl: string
  tiktokHandle: string
  whatsappNumber: string
  phonePrimary: string
  phoneSecondary: string
  contactEmail: string
}

export const DEFAULT_SITE_CONTACT: SiteContactSettings = {
  instagramUrl: '',
  instagramHandle: '',
  tiktokUrl: '',
  tiktokHandle: '',
  whatsappNumber: '',
  phonePrimary: '',
  phoneSecondary: '',
  contactEmail: '',
}

export async function getSiteContactSettings(storeId?: string): Promise<SiteContactSettings> {
  try {
    const row = storeId
      ? await queryOne<{ value: Partial<SiteContactSettings> | null }>(
          `SELECT value FROM settings WHERE key = 'site_contact' AND store_id = $1 LIMIT 1`,
          [storeId]
        )
      : await queryOne<{ value: Partial<SiteContactSettings> | null }>(
          `SELECT value FROM settings WHERE key = 'site_contact' LIMIT 1`
        )
    if (row?.value && typeof row.value === 'object') {
      return {
        ...DEFAULT_SITE_CONTACT,
        ...Object.fromEntries(
          Object.entries(row.value).filter(([, v]) => typeof v === 'string' && v.trim() !== '')
        ),
      }
    }
    return DEFAULT_SITE_CONTACT
  } catch (err) {
    console.error('Error fetching site contact settings:', err)
    return DEFAULT_SITE_CONTACT
  }
}

export interface DeliveryRate {
  state: string
  feeKobo: number
}

export const DEFAULT_DELIVERY_RATES: DeliveryRate[] = [
  { state: 'Lagos', feeKobo: 300000 },
  { state: 'Abuja (FCT)', feeKobo: 450000 },
  { state: 'Ogun', feeKobo: 450000 },
  { state: 'Oyo', feeKobo: 450000 },
  { state: 'Rivers', feeKobo: 600000 },
  { state: 'Other States', feeKobo: 600000 },
]

export async function getDeliveryRates(storeId?: string): Promise<DeliveryRate[]> {
  try {
    const row = storeId
      ? await queryOne<{ value: DeliveryRate[] | null }>(
          `SELECT value FROM settings WHERE key = 'delivery_rates' AND store_id = $1 LIMIT 1`,
          [storeId]
        )
      : await queryOne<{ value: DeliveryRate[] | null }>(
          `SELECT value FROM settings WHERE key = 'delivery_rates' LIMIT 1`
        )
    const raw = typeof row?.value === 'string' ? JSON.parse(row.value) : row?.value
    if (Array.isArray(raw) && raw.length > 0) {
      return raw
        .filter((r) => r && typeof r.state === 'string' && r.state.trim() !== '')
        .map((r) => ({ state: r.state.trim(), feeKobo: Math.max(0, Number(r.feeKobo) || 0) }))
    }
    return DEFAULT_DELIVERY_RATES
  } catch (err) {
    console.error('Error fetching delivery rates:', err)
    return DEFAULT_DELIVERY_RATES
  }
}

export interface BankDetails {
  bankName: string
  accountName: string
  accountNumber: string
  instructions: string
}

export const DEFAULT_BANK_DETAILS: BankDetails = {
  bankName: '',
  accountName: '',
  accountNumber: '',
  instructions:
    'Please use your Order Reference as the transfer narration and send your payment receipt on WhatsApp.',
}

export async function getBankDetails(storeId?: string): Promise<BankDetails> {
  try {
    const row = storeId
      ? await queryOne<{ value: Partial<BankDetails> | null }>(
          `SELECT value FROM settings WHERE key = 'bank_details' AND store_id = $1 LIMIT 1`,
          [storeId]
        )
      : await queryOne<{ value: Partial<BankDetails> | null }>(
          `SELECT value FROM settings WHERE key = 'bank_details' LIMIT 1`
        )
    if (row?.value && typeof row.value === 'object') {
      return {
        bankName: row.value.bankName ?? DEFAULT_BANK_DETAILS.bankName,
        accountName: row.value.accountName ?? DEFAULT_BANK_DETAILS.accountName,
        accountNumber: row.value.accountNumber ?? DEFAULT_BANK_DETAILS.accountNumber,
        instructions: row.value.instructions ?? DEFAULT_BANK_DETAILS.instructions,
      }
    }
    return DEFAULT_BANK_DETAILS
  } catch (err) {
    console.error('Error fetching bank details:', err)
    return DEFAULT_BANK_DETAILS
  }
}
