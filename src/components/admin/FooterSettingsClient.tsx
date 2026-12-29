'use client'

import { useState, useTransition } from 'react'
import { Check } from 'lucide-react'
import { saveFooterSettings } from '@/app/admin/footer/actions'
import type { FooterSettings } from '@/lib/site-settings'

export default function FooterSettingsClient({
  initialSettings,
  storeName,
  storeTagline,
}: {
  initialSettings: FooterSettings
  storeName: string
  storeTagline: string
}) {
  const [form, setForm] = useState<FooterSettings>(initialSettings)
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    startTransition(async () => {
      const res = await saveFooterSettings(form)
      if (res.error) {
        setStatus({ type: 'error', text: res.error })
      } else {
        setStatus({ type: 'success', text: 'Footer settings saved! Your storefront is updated.' })
      }
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-[var(--color-border)] p-6 space-y-6"
    >
      {status && (
        <div
          className={`px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {status.type === 'success' && <Check size={16} />}
          {status.text}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
          Footer Bio / Description
        </label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder={
            storeTagline ||
            `Shop quality products from ${storeName}. Fast delivery and friendly support.`
          }
          className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
        />
        <p className="text-[11px] text-gray-400 mt-1">
          Leave blank to automatically use your store tagline.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
          Copyright Text
        </label>
        <input
          type="text"
          value={form.copyrightText}
          onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
          placeholder={`© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
          className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
        />
      </div>

      <div className="space-y-3 pt-2 border-t border-gray-100">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.showWhatsapp}
            onChange={(e) => setForm({ ...form, showWhatsapp: e.target.checked })}
            className="w-4 h-4 rounded border-gray-300 accent-black"
          />
          <span className="text-sm text-[#1A1F26] font-medium">
            Show &ldquo;Chat on WhatsApp&rdquo; link in footer
          </span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.showSocials}
            onChange={(e) => setForm({ ...form, showSocials: e.target.checked })}
            className="w-4 h-4 rounded border-gray-300 accent-black"
          />
          <span className="text-sm text-[#1A1F26] font-medium">
            Show Instagram &amp; TikTok social icons in footer
          </span>
        </label>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 rounded-lg bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : 'Save Footer Settings'}
        </button>
      </div>
    </form>
  )
}
