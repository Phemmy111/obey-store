'use client'

import { useState, useTransition } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { saveHeroSettings } from '@/app/admin/hero/actions'
import type { HeroAnimationStyle, HeroSettings } from '@/lib/site-settings'

const ANIMATION_OPTIONS: { value: HeroAnimationStyle; label: string; desc: string }[] = [
  { value: 'mask', label: 'Editorial Mask Reveal', desc: 'Lines glide up cleanly from behind a mask' },
  { value: 'fade', label: 'Soft Fade', desc: 'Gentle blur-to-sharp fade entrance' },
  { value: 'slide', label: 'Dynamic Slide', desc: 'Snappy vertical slot slide-in' },
  { value: 'zoom', label: 'Crisp Ease', desc: 'Fast subtle entrance for minimal stores' },
]

export default function HeroSettingsClient({
  initialSettings,
  storeName,
  storeTagline,
}: {
  initialSettings: HeroSettings
  storeName: string
  storeTagline: string
}) {
  const [form, setForm] = useState<HeroSettings>(initialSettings)
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const previewEyebrow = form.eyebrow.trim() || storeName
  const previewHeadline = form.headline.trim() || `Welcome to\n*${storeName}*.`
  const previewSubtext =
    form.subtext.trim() ||
    storeTagline ||
    `Discover quality products curated by ${storeName}. Fast delivery and friendly support.`

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    startTransition(async () => {
      const res = await saveHeroSettings(form)
      if (res.error) {
        setStatus({ type: 'error', text: res.error })
      } else {
        setStatus({ type: 'success', text: 'Hero settings saved! Your storefront is updated.' })
      }
    })
  }

  return (
    <div className="space-y-8">
      {/* Live Preview */}
      <div
        className="rounded-xl p-8 text-white relative overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 75% 50%, #2D1A22 0%, #1A1F26 65%)' }}
      >
        <div className="max-w-xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-[#D4AF37]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
              {previewEyebrow}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight whitespace-pre-line mb-3">
            {previewHeadline.replace(/\*/g, '')}
          </h2>
          <p className="text-sm text-white/70 leading-relaxed mb-6">{previewSubtext}</p>
          <div className="flex flex-wrap gap-3">
            <span className="px-5 py-2.5 bg-[#D4AF37] text-black text-xs font-bold uppercase tracking-wider rounded-sm">
              {form.ctaLabel || 'Shop Now'}
            </span>
            {form.cta2Label && (
              <span className="px-5 py-2.5 border border-white/40 text-white text-xs font-bold uppercase tracking-wider rounded-sm">
                {form.cta2Label}
              </span>
            )}
          </div>
        </div>
        <div className="absolute top-3 right-3 text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
          <Sparkles size={12} /> Live Preview
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[var(--color-border)] p-6 space-y-5">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Eyebrow Label
            </label>
            <input
              type="text"
              value={form.eyebrow}
              onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
              placeholder={storeName}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
            <p className="text-[11px] text-gray-400 mt-1">Leave blank to use your store name.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Text Animation Style
            </label>
            <select
              value={form.animationStyle}
              onChange={(e) =>
                setForm({ ...form, animationStyle: e.target.value as HeroAnimationStyle })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            >
              {ANIMATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.desc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
            Headline
          </label>
          <textarea
            rows={2}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            placeholder={`Welcome to\n*${storeName}*.`}
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Use new lines to break lines, and wrap a word in <code>*asterisks*</code> for gold shimmer highlight.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
            Subtext
          </label>
          <textarea
            rows={2}
            value={form.subtext}
            onChange={(e) => setForm({ ...form, subtext: e.target.value })}
            placeholder={storeTagline || `Short description about ${storeName}`}
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Primary Button Label
            </label>
            <input
              type="text"
              value={form.ctaLabel}
              onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
              placeholder="Shop the Collection"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Primary Button Link
            </label>
            <input
              type="text"
              value={form.ctaHref}
              onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
              placeholder="/shop"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Secondary Button Label (optional)
            </label>
            <input
              type="text"
              value={form.cta2Label}
              onChange={(e) => setForm({ ...form, cta2Label: e.target.value })}
              placeholder="e.g. New Arrivals"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Secondary Button Link (optional)
            </label>
            <input
              type="text"
              value={form.cta2Href}
              onChange={(e) => setForm({ ...form, cta2Href: e.target.value })}
              placeholder="/shop"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2.5 rounded-lg bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
          >
            {isPending ? 'Saving...' : 'Save Hero Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
