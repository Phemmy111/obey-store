import { query, queryOne } from '@/lib/db'
import { getStoreUrl } from '@/lib/store-url'
import type { Store } from '@/lib/stores'

export interface ObeyBusinessIntegrationSettings {
  connected: boolean
  workspaceSlug: string | null
  workspaceId: string | null
  chatWidgetUrl: string | null
  controlRoomUrl: string | null
  lastSyncedAt: string | null
  syncProducts: boolean
  syncPolicies: boolean
  enableOrderLookup: boolean
  showChatWidget: boolean
  agentName: string
  welcomeMessage: string
}

export const DEFAULT_OBEY_BUSINESS_SETTINGS: ObeyBusinessIntegrationSettings = {
  connected: false,
  workspaceSlug: null,
  workspaceId: null,
  chatWidgetUrl: null,
  controlRoomUrl: null,
  lastSyncedAt: null,
  syncProducts: true,
  syncPolicies: true,
  enableOrderLookup: true,
  showChatWidget: true,
  agentName: 'Store Assistant',
  welcomeMessage: 'Hi! How can I help you find a product or check your order today?',
}

export function verifyIntegrationSecret(req: Request): boolean {
  const configured = process.env.OBEY_INTEGRATION_SECRET?.trim()
  if (!configured) return false
  const authHeader = req.headers.get('authorization') || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  return token.length > 0 && token === configured
}

export async function getObeyBusinessSettings(
  storeId: string
): Promise<ObeyBusinessIntegrationSettings> {
  const row = await queryOne<{ value: Partial<ObeyBusinessIntegrationSettings> }>(
    `SELECT value FROM settings WHERE key = 'obey_business_integration' AND store_id = $1 LIMIT 1`,
    [storeId]
  )
  return {
    ...DEFAULT_OBEY_BUSINESS_SETTINGS,
    ...(row?.value ?? {}),
  }
}

export async function saveObeyBusinessSettings(
  storeId: string,
  settings: ObeyBusinessIntegrationSettings
): Promise<void> {
  const updated = await query(
    `UPDATE settings SET value = $1::jsonb, updated_at = NOW()
     WHERE key = 'obey_business_integration' AND store_id = $2 RETURNING key`,
    [JSON.stringify(settings), storeId]
  )
  if (updated.length === 0) {
    await query(
      `INSERT INTO settings (store_id, key, value, updated_at)
       VALUES ($1, 'obey_business_integration', $2::jsonb, NOW())`,
      [storeId, JSON.stringify(settings)]
    )
  }
}

export async function buildStoreContext(store: Store) {
  const storeUrl = getStoreUrl(store.slug)

  const [products, categories, settingRows] = await Promise.all([
    query<any>(
      `SELECT p.id, p.name, p.slug, p.description, p.price_kobo, p.stock_quantity, p.is_active,
              c.name AS category_name,
              (SELECT url FROM product_media pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1) AS image_url
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.store_id = $1 AND p.is_active = true
       ORDER BY p.created_at DESC
       LIMIT 200`,
      [store.id]
    ).catch((err) => {
      console.error('buildStoreContext products query failed:', err)
      return []
    }),
    query<any>(
      `SELECT id, name, slug, description
       FROM categories
       WHERE store_id = $1
       ORDER BY name ASC
       LIMIT 100`,
      [store.id]
    ).catch(() => []),
    query<{ key: string; value: unknown }>(
      `SELECT key, value FROM settings
       WHERE store_id = $1 AND key IN ('footer_settings', 'delivery_settings', 'site_settings')`,
      [store.id]
    ).catch(() => []),
  ])

  const settingsMap = Object.fromEntries(settingRows.map((r) => [r.key, r.value]))

  return {
    store: {
      id: store.id,
      slug: store.slug,
      name: store.name,
      tagline: store.tagline,
      currency: store.currency || 'NGN',
      email: store.email,
      whatsappNumber: store.whatsapp_number,
      url: storeUrl,
      pages: {
        home: storeUrl,
        shop: `${storeUrl}/shop`,
        delivery: `${storeUrl}/delivery`,
        privacy: `${storeUrl}/privacy`,
        terms: `${storeUrl}/terms`,
      },
    },
    categories: categories.map((c: any) => ({
      name: c.name,
      slug: c.slug,
      description: c.description || null,
      url: `${storeUrl}/shop/category/${c.slug}`,
    })),
    products: products.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description || null,
      category: p.category_name || null,
      priceKobo: Number(p.price_kobo || 0),
      priceFormatted: `${store.currency || 'NGN'} ${(Number(p.price_kobo || 0) / 100).toLocaleString()}`,
      inStock: p.stock_quantity === null || p.stock_quantity === undefined || Number(p.stock_quantity) > 0,
      stockQty: p.stock_quantity ?? null,
      imageUrl: p.image_url || null,
      url: `${storeUrl}/shop/${p.slug}`,
    })),
    policies: {
      footer: settingsMap.footer_settings ?? null,
      delivery: settingsMap.delivery_settings ?? null,
    },
    generatedAt: new Date().toISOString(),
  }
}
