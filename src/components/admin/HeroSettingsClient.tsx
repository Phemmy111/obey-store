'use client'

import { useState, useTransition } from 'react'
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react'
import { saveHeroSettings } from '@/app/admin/hero/actions'
import type { HeroAnimationStyle, HeroSettings, HeroSlideItem } from '@/lib/site-settings'

const ANIMATION_OPTIONS: { value: HeroAnimationStyle; label: string; desc: string }[] = [
  { value: 'mask', label: 'Editorial Mask Reveal', desc: 'Lines glide up cleanly from behind a mask' },
  { value: 'fade', label: 'Soft Fade', desc: 'Gentle blur-to-sharp fade entrance' },
  { value: 'slide', label: 'Dynamic Slide', desc: 'Snappy vertical slot slide-in' },
  { value: 'zoom', label: 'Crisp Ease', desc: 'Fast subtle entrance for minimal stores' },
]

function emptySlide(): HeroSlideItem {
  return {
    eyebrow: '',
    headline: '',
    subtext: '',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    cta2Label: '',
    cta2Href: '',
  }
}

export default function HeroSettingsClient({
  initialSettings,
  storeName,
  storeTagline,
}: {
  initialSettings: HeroSettings
  storeName: string
  storeTagline: string
}) {
  const initialSlides: HeroSlideItem[] =
    Array.isArray(initialSettings.slides) && initialSettings.slides.length > 0
      ? initialSettings.slides
      : [
          {
            eyebrow: initialSettings.eyebrow || '',
            headline: initialSettings.headline || '',
            subtext: initialSettings.subtext || '',
            ctaLabel: initialSettings.ctaLabel || 'Shop Now',
            ctaHref: initialSettings.ctaHref || '/shop',
            cta2Label: initialSettings.cta2Label || '',
            cta2Href: initialSettings.cta2Href || '',
          },
        ]

  const [slides, setSlides] = useState<HeroSlideItem[]>(initialSlides)
  const [activeIdx, setActiveIdx] = useState(0)
  const [animationStyle, setAnimationStyle] = useState<HeroAnimationStyle>(
    initialSettings.animationStyle || 'mask'
  )
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const current = slides[activeIdx] ?? slides[0]

  const updateCurrent = (patch: Partial<HeroSlideItem>) => {
    setSlides((prev) => prev.map((s, i) => (i === activeIdx ? { ...s, ...patch } : s)))
  }

  const addSlide = () => {
    if (slides.length >= 6) return
    const next = [...slides, emptySlide()]
    setSlides(next)
    setActiveIdx(next.length - 1)
  }

  const removeSlide = (idx: number) => {
    if (slides.length <= 1) return
    const next = slides.filter((_, i) => i !== idx)
    setSlides(next)
    setActiveIdx((prev) => Math.min(prev, next.length - 1))
  }

  const previewEyebrow = current.eyebrow.trim() || storeName
  const previewHeadline = current.headline.trim() || `Welcome to\n*${storeName}*.`
  const previewSubtext =
    current.subtext.trim() ||
    storeTagline ||
    `Discover quality products curated by ${storeName}. Fast delivery and friendly support.`

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    startTransition(async () => {
      const res = await saveHeroSettings({
        ...slides[0],
        animationStyle,
        slides,
      })
      if (res.error) {
        setStatus({ type: 'error', text: res.error })
      } else {
        setStatus({
          type: 'success',
          text: `Saved ${slides.length} hero slide${slides.length > 1 ? 's' : ''}! They will cycle automatically on your storefront.`,
        })
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Slide tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {slides.map((_, i) => (
          <div key={i} className="flex items-center">
            <button
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                i === activeIdx
                  ? 'bg-black text-white'
                  : 'bg-white border border-gray-300 text-[#1A1F26] hover:bg-gray-50'
              }`}
            >
              Hero Slide {i + 1}
            </button>
            {slides.length > 1 && (
              <button
                type="button"
                onClick={() => removeSlide(i)}
                aria-label={`Remove Hero Slide ${i + 1}`}
                className="ml-1 p-1.5 text-gray-400 hover:text-red-600 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        {slides.length < 6 && (
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-dashed border-[#D4AF37] text-[#8C6518] hover:bg-[#D4AF37]/10 transition-colors"
          >
            <Plus size={14} /> Add Hero Slide
          </button>
        )}
      </div>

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
              {current.ctaLabel || 'Shop Now'}
            </span>
            {current.cta2Label && (
              <span className="px-5 py-2.5 border border-white/40 text-white text-xs font-bold uppercase tracking-wider rounded-sm">
                {current.cta2Label}
              </span>
            )}
          </div>
        </div>
        <div className="absolute top-3 right-3 text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
          <Sparkles size={12} /> Slide {activeIdx + 1} of {slides.length}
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
              value={current.eyebrow}
              onChange={(e) => updateCurrent({ eyebrow: e.target.value })}
              placeholder={storeName}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            />
            <p className="text-[11px] text-gray-400 mt-1">Leave blank to use your store name.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-1.5">
              Text Animation Style (All Slides)
            </label>
            <select
              value={animationStyle}
              onChange={(e) => setAnimationStyle(e.target.value as HeroAnimationStyle)}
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
            value={current.headline}
            onChange={(e) => updateCurrent({ headline: e.target.value })}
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
            value={current.subtext}
            onChange={(e) => updateCurrent({ subtext: e.target.value })}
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
              value={current.ctaLabel}
              onChange={(e) => updateCurrent({ ctaLabel: e.target.value })}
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
              value={current.ctaHref}
              onChange={(e) => updateCurrent({ ctaHref: e.target.value })}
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
              value={current.cta2Label}
              onChange={(e) => updateCurrent({ cta2Label: e.target.value })}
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
              value={current.cta2Href}
              onChange={(e) => updateCurrent({ cta2Href: e.target.value })}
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
            {isPending ? 'Saving...' : `Save All Hero Slides (${slides.length})`}
          </button>
        </div>
      </form>
    </div>
  )
}
