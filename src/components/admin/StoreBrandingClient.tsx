'use client'

import { useState } from 'react'
import { Loader2, Check, Copy, ExternalLink } from 'lucide-react'
import { saveStoreBranding, type StoreBrandingInput } from '@/app/admin/settings/actions'
import { getStoreUrl } from '@/lib/store-url'

interface Props {
  initialStore: StoreBrandingInput
  rootDomain: string
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export function StoreBrandingClient({ initialStore, rootDomain }: Props) {
  const [form, setForm] = useState<StoreBrandingInput>(initialStore)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const liveUrl = getStoreUrl(form.slug || 'your-store', rootDomain)

  const handleChange = (field: keyof StoreBrandingInput, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === 'slug' ? toSlug(value) : value,
    }))
    setSaved(false)
    setError(null)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback ignored
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaved(false)
    setError(null)

    const result = await saveStoreBranding(form)
    setIsSaving(false)

    if (result.success) {
      if (result.slug) setForm((prev) => ({ ...prev, slug: result.slug! }))
      setSaved(true)
    } else {
      setError(result.error || 'Failed to save branding')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 mb-10">
      {/* Live Store URL Banner */}
      <div className="bg-[#141414] text-white rounded-xl p-5 sm:p-6 shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C77A] mb-2">
          Your Live Storefront URL
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <code className="flex-1 min-w-0 truncate bg-white/10 border border-white/15 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white">
            {liveUrl}
          </code>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#C89B3C] hover:bg-[#d6ac4f] text-[#141414] px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors"
            >
              <ExternalLink size={14} />
              Open Store
            </a>
          </div>
        </div>
      </div>

      {/* Brand Identity Card */}
      <div className="bg-white border border-[#E8E5DF] rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#0D0D0D]">Brand Identity &amp; Appearance</h2>
          <p className="text-xs text-[#7A7069] mt-0.5">
            Customize your store header name, subdomain link, logo, tagline, and primary brand color.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Business Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Your Business Name"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Store Subdomain
            </label>
            <div className="flex rounded-md border border-[#E8E5DF] overflow-hidden focus-within:border-[#B8882C]">
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
                placeholder="yourstore"
                className="flex-1 min-w-0 p-2.5 text-sm focus:outline-none"
              />
              <span className="shrink-0 bg-neutral-100 border-l border-[#E8E5DF] px-2.5 py-2.5 text-xs text-neutral-600 flex items-center">
                .{rootDomain}
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Short Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              placeholder="Quality products delivered fast"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Logo URL
            </label>
            <div className="flex items-center gap-3">
              {form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt={form.name || 'Store logo'}
                  className="h-10 w-10 rounded-full object-cover border border-[#E8E5DF] shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-neutral-100 border border-[#E8E5DF] flex items-center justify-center text-xs font-bold text-neutral-500 shrink-0">
                  {(form.name || 'S').charAt(0).toUpperCase()}
                </div>
              )}
              <input
                type="url"
                value={form.logoUrl}
                onChange={(e) => handleChange('logoUrl', e.target.value)}
                placeholder="https://.../logo.png"
                className="flex-1 min-w-0 border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Primary Brand Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.primaryColor || '#111827'}
                onChange={(e) => handleChange('primaryColor', e.target.value)}
                className="h-10 w-14 rounded-md border border-[#E8E5DF] p-0.5 cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={form.primaryColor}
                onChange={(e) => handleChange('primaryColor', e.target.value)}
                placeholder="#111827"
                className="flex-1 min-w-0 border border-[#E8E5DF] rounded-md p-2.5 text-sm font-mono focus:outline-none focus:border-[#B8882C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              WhatsApp Number
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => handleChange('whatsappNumber', e.target.value)}
              placeholder="+234 801 234 5678"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">
              Store Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="hello@yourbusiness.com"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <div className="flex items-center gap-4 pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-[#0D0D0D] hover:bg-[#1A1F26] text-white px-6 py-2.5 rounded-md font-bold text-sm flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {isSaving && <Loader2 size={16} className="animate-spin" />}
            Save Brand Settings
          </button>
          {saved && (
            <span className="text-sm text-green-600 font-medium flex items-center gap-1">
              <Check size={16} /> Saved
            </span>
          )}
        </div>
      </div>
    </form>
  )
}
