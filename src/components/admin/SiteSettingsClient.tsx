'use client'

import { useState } from 'react'
import { Loader2, Check } from 'lucide-react'
import { saveSiteContactSettings } from '@/app/admin/settings/actions'
import type { SiteContactSettings } from '@/lib/site-settings'

export function SiteSettingsClient({ initialSettings }: { initialSettings: SiteContactSettings }) {
  const [form, setForm] = useState<SiteContactSettings>(initialSettings)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (field: keyof SiteContactSettings, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaved(false)
    setError(null)

    const result = await saveSiteContactSettings(form)
    setIsSaving(false)

    if (result.success) {
      setSaved(true)
    } else {
      setError(result.error || 'Failed to save settings')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <div className="bg-white border border-[#E8E5DF] rounded-xl p-6 shadow-sm space-y-5">
        <h2 className="text-lg font-bold text-[#0D0D0D]">Social Media Platforms</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Instagram Handle</label>
            <input
              type="text"
              value={form.instagramHandle}
              onChange={e => handleChange('instagramHandle', e.target.value)}
              placeholder="@yourbusiness"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={e => handleChange('instagramUrl', e.target.value)}
              placeholder="https://www.instagram.com/yourbusiness"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">TikTok Handle</label>
            <input
              type="text"
              value={form.tiktokHandle}
              onChange={e => handleChange('tiktokHandle', e.target.value)}
              placeholder="@yourbusiness"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">TikTok URL</label>
            <input
              type="url"
              value={form.tiktokUrl}
              onChange={e => handleChange('tiktokUrl', e.target.value)}
              placeholder="https://www.tiktok.com/@yourbusiness"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E8E5DF] rounded-xl p-6 shadow-sm space-y-5">
        <h2 className="text-lg font-bold text-[#0D0D0D]">Contact Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">WhatsApp Number (with country code)</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={e => handleChange('whatsappNumber', e.target.value)}
              placeholder="2348012345678"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={e => handleChange('contactEmail', e.target.value)}
              placeholder="hello@yourbusiness.com"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Primary Phone</label>
            <input
              type="text"
              value={form.phonePrimary}
              onChange={e => handleChange('phonePrimary', e.target.value)}
              placeholder="08012345678"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Secondary Phone</label>
            <input
              type="text"
              value={form.phoneSecondary}
              onChange={e => handleChange('phoneSecondary', e.target.value)}
              placeholder="08098765432"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600 font-medium">{error}</p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#0D0D0D] hover:bg-[#1A1F26] text-white px-6 py-2.5 rounded-md font-bold text-sm flex items-center gap-2 transition disabled:opacity-50"
        >
          {isSaving && <Loader2 size={16} className="animate-spin" />}
          Save Settings
        </button>

        {saved && (
          <span className="text-sm text-green-600 font-medium flex items-center gap-1">
            <Check size={16} /> Saved
          </span>
        )}
      </div>
    </form>
  )
}
