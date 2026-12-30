'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentAdminStore } from '@/lib/current-store'
import {
  buildStoreContext,
  getObeyBusinessSettings,
  saveObeyBusinessSettings,
  type ObeyBusinessIntegrationSettings,
} from '@/lib/obey-business'

export async function loadAiAgentState() {
  const store = await getCurrentAdminStore()
  if (!store) return null
  const settings = await getObeyBusinessSettings(store.id)
  return {
    store: { id: store.id, name: store.name, slug: store.slug },
    settings,
    businessConfigured: Boolean(process.env.OBEY_BUSINESS_API_URL?.trim()),
    secretConfigured: Boolean(process.env.OBEY_INTEGRATION_SECRET?.trim()),
  }
}

export async function connectObeyBusiness(
  overrides?: Partial<ObeyBusinessIntegrationSettings>
) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found' }

    const current = await getObeyBusinessSettings(store.id)
    const next: ObeyBusinessIntegrationSettings = {
      ...current,
      ...(overrides ?? {}),
    }

    const context = await buildStoreContext(store)
    const apiUrl = process.env.OBEY_BUSINESS_API_URL?.trim().replace(/\/+$/, '')
    const secret = process.env.OBEY_INTEGRATION_SECRET?.trim()

    let workspaceSlug = next.workspaceSlug || store.slug
    let workspaceId = next.workspaceId || `store_${store.id.slice(0, 8)}`
    let chatWidgetUrl = next.chatWidgetUrl || null
    let controlRoomUrl = next.controlRoomUrl || null

    if (apiUrl && secret) {
      const res = await fetch(`${apiUrl}/api/obey/integrations/obey-store/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${secret}`,
        },
        body: JSON.stringify({
          store: context.store,
          categories: next.syncProducts ? context.categories : [],
          products: next.syncProducts ? context.products : [],
          policies: next.syncPolicies ? context.policies : null,
          enableOrderLookup: next.enableOrderLookup,
          agentName: next.agentName,
          welcomeMessage: next.welcomeMessage,
        }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        return {
          success: false,
          error: `Obey Business responded with ${res.status}${text ? `: ${text.slice(0, 140)}` : ''}`,
        }
      }

      const data = await res.json().catch(() => ({}))
      workspaceSlug = data.workspaceSlug || workspaceSlug
      workspaceId = data.workspaceId || workspaceId
      chatWidgetUrl =
        data.chatWidgetUrl === undefined ? chatWidgetUrl : (data.chatWidgetUrl || null)
      controlRoomUrl = data.controlRoomUrl || controlRoomUrl
    }

    const saved: ObeyBusinessIntegrationSettings = {
      ...next,
      connected: true,
      workspaceSlug,
      workspaceId,
      chatWidgetUrl,
      controlRoomUrl,
      lastSyncedAt: new Date().toISOString(),
    }
    await saveObeyBusinessSettings(store.id, saved)
    revalidatePath('/admin/ai-agent')
    revalidatePath('/', 'layout')

    return {
      success: true,
      settings: saved,
      productCount: context.products.length,
      categoryCount: context.categories.length,
      remoteSynced: Boolean(apiUrl && secret),
    }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to connect Obey Business' }
  }
}

export async function updateAiAgentSettings(
  patch: Partial<ObeyBusinessIntegrationSettings>
) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found' }

    const current = await getObeyBusinessSettings(store.id)
    const next: ObeyBusinessIntegrationSettings = { ...current, ...patch }
    await saveObeyBusinessSettings(store.id, next)
    revalidatePath('/admin/ai-agent')
    revalidatePath('/', 'layout')
    return { success: true, settings: next }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update settings' }
  }
}

export async function disconnectObeyBusiness() {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found' }

    const current = await getObeyBusinessSettings(store.id)
    const next: ObeyBusinessIntegrationSettings = {
      ...current,
      connected: false,
      chatWidgetUrl: null,
    }
    await saveObeyBusinessSettings(store.id, next)
    revalidatePath('/admin/ai-agent')
    revalidatePath('/', 'layout')
    return { success: true, settings: next }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to disconnect' }
  }
}
