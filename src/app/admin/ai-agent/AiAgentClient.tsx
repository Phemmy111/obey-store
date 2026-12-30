'use client'

import { useState } from 'react'
import { Bot, CheckCircle2, Loader2, RefreshCw, Unlink, Sparkles } from 'lucide-react'
import type { ObeyBusinessIntegrationSettings } from '@/lib/obey-business'
import {
  connectObeyBusiness,
  disconnectObeyBusiness,
  updateAiAgentSettings,
} from './actions'

export function AiAgentClient({
  storeName,
  storeSlug,
  initialSettings,
  businessConfigured,
  secretConfigured,
}: {
  storeName: string
  storeSlug: string
  initialSettings: ObeyBusinessIntegrationSettings
  businessConfigured: boolean
  secretConfigured: boolean
}) {
  const [settings, setSettings] = useState(initialSettings)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const handleConnect = async () => {
    setLoading(true)
    setMessage(null)
    const res = await connectObeyBusiness(settings)
    setLoading(false)
    if (res.success && res.settings) {
      setSettings(res.settings)
      setMessage({
        type: 'ok',
        text: res.remoteSynced
          ? `Connected & synced ${res.productCount} products and ${res.categoryCount} categories with Obey Business.`
          : `Saved local connection (${res.productCount} products ready). Set OBEY_BUSINESS_API_URL & OBEY_INTEGRATION_SECRET to sync live.`,
      })
    } else {
      setMessage({ type: 'err', text: res.error || 'Could not connect.' })
    }
  }

  const handleDisconnect = async () => {
    setLoading(true)
    setMessage(null)
    const res = await disconnectObeyBusiness()
    setLoading(false)
    if (res.success && res.settings) {
      setSettings(res.settings)
      setMessage({ type: 'ok', text: 'Disconnected Obey Business AI agent.' })
    } else {
      setMessage({ type: 'err', text: res.error || 'Could not disconnect.' })
    }
  }

  const handleToggle = async (
    key: 'syncProducts' | 'syncPolicies' | 'enableOrderLookup' | 'showChatWidget'
  ) => {
    const nextValue = !settings[key]
    setSettings((s) => ({ ...s, [key]: nextValue }))
    setSaving(true)
    const res = await updateAiAgentSettings({ [key]: nextValue })
    setSaving(false)
    if (!res.success) {
      setSettings((s) => ({ ...s, [key]: !nextValue }))
      setMessage({ type: 'err', text: res.error || 'Failed to save toggle.' })
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0D0D0D] flex items-center gap-3">
          <Bot className="w-8 h-8 text-[#B8882C]" />
          Obey Business AI Agent
        </h1>
        <p className="text-sm text-[#7A7069] mt-1">
          Connect <strong>{storeName}</strong> to Obey Business to automatically launch an AI
          assistant aware of your products, categories, policies, and orders.
        </p>
      </div>

      {!businessConfigured || !secretConfigured ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Setup note:</strong> Add <code>OBEY_BUSINESS_API_URL</code> and{' '}
          <code>OBEY_INTEGRATION_SECRET</code> in your Vercel environment variables to enable live
          syncing with Obey Business.
        </div>
      ) : null}

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            message.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Connection Status Card */}
      <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                settings.connected ? 'bg-emerald-100 text-emerald-700' : 'bg-[#F5F4F0] text-[#7A7069]'
              }`}
            >
              {settings.connected ? <CheckCircle2 size={22} /> : <Sparkles size={22} />}
            </div>
            <div>
              <p className="font-semibold text-[#0D0D0D]">
                {settings.connected ? 'Connected to Obey Business' : 'Not Connected Yet'}
              </p>
              <p className="text-xs text-[#7A7069]">
                {settings.connected
                  ? `Workspace: ${settings.workspaceSlug || storeSlug}${
                      settings.lastSyncedAt
                        ? ` · Synced ${new Date(settings.lastSyncedAt).toLocaleString()}`
                        : ''
                    }`
                  : 'One-click setup creates and links your store AI workspace.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {settings.connected ? (
              <>
                {(settings.controlRoomUrl ||
                  (settings.chatWidgetUrl &&
                    /\/sso|\/control-room/i.test(settings.chatWidgetUrl))) && (
                  <a
                    href={settings.controlRoomUrl || settings.chatWidgetUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B8882C] text-white text-xs font-semibold hover:opacity-90"
                  >
                    Open Control Room ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleConnect}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D0D0D] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                  Sync Store Data
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                >
                  <Unlink size={14} />
                  Disconnect
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D0D0D] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Bot size={16} />}
                Connect &amp; Setup AI Agent
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Capabilities / Permissions */}
      <div className="bg-white rounded-2xl border border-[#E8E5DF] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0D0D0D]">Agent Permissions &amp; Context</h2>
          {saving && <span className="text-xs text-[#7A7069]">Saving…</span>}
        </div>

        {(
          [
            {
              key: 'syncProducts',
              title: 'Products & Categories',
              desc: 'Share names, prices, stock availability, images, and product links.',
            },
            {
              key: 'syncPolicies',
              title: 'Store Info & Policies',
              desc: 'Share tagline, delivery info, contact details, and policy pages.',
            },
            {
              key: 'enableOrderLookup',
              title: 'Customer Order Lookup',
              desc: 'Allow customers to check order status by order reference and email/phone.',
            },
            {
              key: 'showChatWidget',
              title: 'Storefront Chat Widget',
              desc: 'Show the floating Obey Business chat button on your live store.',
            },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="flex items-start justify-between gap-4 py-3 border-t border-[#F0EDE8] first:border-t-0 cursor-pointer"
          >
            <div>
              <p className="text-sm font-semibold text-[#0D0D0D]">{item.title}</p>
              <p className="text-xs text-[#7A7069]">{item.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={settings[item.key]}
              onChange={() => handleToggle(item.key)}
              className="mt-1 h-4 w-4 accent-[#0D0D0D]"
            />
          </label>
        ))}
      </div>
    </div>
  )
}
