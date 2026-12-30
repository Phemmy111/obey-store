import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { queryOne } from '@/lib/db'

function cacheByStore<T>(
  key: string,
  storeId: string | undefined,
  fetcher: () => Promise<T>,
  revalidate = 300
): Promise<T> {
  if (!storeId) return fetcher()
  return unstable_cache(fetcher, [key, storeId], {
    tags: [`store:${storeId}`],
    revalidate,
  })()
}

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

export const getSiteContactSettings = cache(async (storeId?: string): Promise<SiteContactSettings> => {
  return cacheByStore('site_contact', storeId, async () => {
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
  })
})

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

export const getDeliveryRates = cache(async (storeId?: string): Promise<DeliveryRate[]> => {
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
})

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

export const getBankDetails = cache(async (storeId?: string): Promise<BankDetails> => {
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
})

export type HeroAnimationStyle = 'mask' | 'fade' | 'slide' | 'zoom'

export interface HeroSlideItem {
  eyebrow: string
  headline: string
  subtext: string
  ctaLabel: string
  ctaHref: string
  cta2Label: string
  cta2Href: string
}

export interface HeroSettings {
  eyebrow: string
  headline: string
  subtext: string
  ctaLabel: string
  ctaHref: string
  cta2Label: string
  cta2Href: string
  animationStyle: HeroAnimationStyle
  slides?: HeroSlideItem[]
}

export const DEFAULT_HERO_SETTINGS: HeroSettings = {
  eyebrow: '',
  headline: '',
  subtext: '',
  ctaLabel: 'Shop Now',
  ctaHref: '/shop',
  cta2Label: '',
  cta2Href: '',
  animationStyle: 'mask',
  slides: [],
}

export const getHeroSettings = cache(async (storeId?: string): Promise<HeroSettings> => {
  return cacheByStore('hero_settings', storeId, async () => {
    try {
      const row = storeId
        ? await queryOne<{ value: Partial<HeroSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'hero_settings' AND store_id = $1 LIMIT 1`,
            [storeId]
          )
        : await queryOne<{ value: Partial<HeroSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'hero_settings' LIMIT 1`
          )
      if (row?.value && typeof row.value === 'object') {
        const val = row.value as Partial<HeroSettings>
        const strFields = Object.fromEntries(
          Object.entries(val).filter(([, v]) => typeof v === 'string')
        )
        const slides = Array.isArray(val.slides)
          ? val.slides
              .filter((s) => s && typeof s === 'object')
              .map((s) => ({
                eyebrow: typeof s.eyebrow === 'string' ? s.eyebrow : '',
                headline: typeof s.headline === 'string' ? s.headline : '',
                subtext: typeof s.subtext === 'string' ? s.subtext : '',
                ctaLabel: typeof s.ctaLabel === 'string' ? s.ctaLabel : 'Shop Now',
                ctaHref: typeof s.ctaHref === 'string' ? s.ctaHref : '/shop',
                cta2Label: typeof s.cta2Label === 'string' ? s.cta2Label : '',
                cta2Href: typeof s.cta2Href === 'string' ? s.cta2Href : '',
              }))
          : []
        return {
          ...DEFAULT_HERO_SETTINGS,
          ...strFields,
          slides,
        }
      }
      return DEFAULT_HERO_SETTINGS
    } catch (err) {
      console.error('Error fetching hero settings:', err)
      return DEFAULT_HERO_SETTINGS
    }
  })
})

export interface FooterSettings {
  bio: string
  copyrightText: string
  showSocials: boolean
  showWhatsapp: boolean
}

export const DEFAULT_FOOTER_SETTINGS: FooterSettings = {
  bio: '',
  copyrightText: '',
  showSocials: true,
  showWhatsapp: true,
}

export const getFooterSettings = cache(async (storeId?: string): Promise<FooterSettings> => {
  return cacheByStore('footer_settings', storeId, async () => {
    try {
      const row = storeId
        ? await queryOne<{ value: Partial<FooterSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'footer_settings' AND store_id = $1 LIMIT 1`,
            [storeId]
          )
        : await queryOne<{ value: Partial<FooterSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'footer_settings' LIMIT 1`
          )
      if (row?.value && typeof row.value === 'object') {
        return {
          bio: typeof row.value.bio === 'string' ? row.value.bio : '',
          copyrightText:
            typeof row.value.copyrightText === 'string' ? row.value.copyrightText : '',
          showSocials:
            typeof row.value.showSocials === 'boolean' ? row.value.showSocials : true,
          showWhatsapp:
            typeof row.value.showWhatsapp === 'boolean' ? row.value.showWhatsapp : true,
        }
      }
      return DEFAULT_FOOTER_SETTINGS
    } catch (err) {
      console.error('Error fetching footer settings:', err)
      return DEFAULT_FOOTER_SETTINGS
    }
  })
})

import {
  DEFAULT_THEME_SETTINGS,
  type ThemeSettings,
} from '@/lib/theme-presets'

export const getThemeSettings = cache(async (storeId?: string): Promise<ThemeSettings> => {
  return cacheByStore('theme_settings', storeId, async () => {
    try {
      const row = storeId
        ? await queryOne<{ value: Partial<ThemeSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'theme_settings' AND store_id = $1 LIMIT 1`,
            [storeId]
          )
        : await queryOne<{ value: Partial<ThemeSettings> | null }>(
            `SELECT value FROM settings WHERE key = 'theme_settings' LIMIT 1`
          )
      if (row?.value && typeof row.value === 'object') {
        return {
          ...DEFAULT_THEME_SETTINGS,
          ...Object.fromEntries(
            Object.entries(row.value).filter(([, v]) => typeof v === 'string' && v.trim() !== '')
          ),
        } as ThemeSettings
      }
      return DEFAULT_THEME_SETTINGS
    } catch (err) {
      console.error('Error fetching theme settings:', err)
      return DEFAULT_THEME_SETTINGS
    }
  })
})

