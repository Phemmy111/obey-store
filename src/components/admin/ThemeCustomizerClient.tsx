'use client'

import { useState, useTransition } from 'react'
import { Check, LayoutTemplate, Palette, RotateCcw } from 'lucide-react'
import { saveThemeSettings } from '@/app/admin/theme/actions'
import {
  COLOR_PALETTE_PRESETS,
  DEFAULT_THEME_SETTINGS,
  getRadiusPx,
  LAYOUT_TEMPLATES,
  type FontStyleId,
  type RadiusStyleId,
  type ThemeSettings,
} from '@/lib/theme-presets'

const COLOR_FIELDS: { key: keyof ThemeSettings; label: string; hint: string }[] = [
  { key: 'primaryColor', label: 'Primary Color', hint: 'Buttons, badges, highlights' },
  { key: 'accentColor', label: 'Accent Color', hint: 'Gold/secondary accents, dividers' },
  { key: 'backgroundColor', label: 'Page Background', hint: 'Main storefront canvas' },
  { key: 'surfaceColor', label: 'Card Surface', hint: 'Product cards & panels' },
  { key: 'textColor', label: 'Text Color', hint: 'Headings & body text' },
  { key: 'darkBgColor', label: 'Dark Sections / Footer', hint: 'Hero, lookbook & footer' },
]

export default function ThemeCustomizerClient({
  initialTheme,
  storeName,
}: {
  initialTheme: ThemeSettings
  storeName: string
}) {
  const [theme, setTheme] = useState<ThemeSettings>(initialTheme)
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const radiusPx = getRadiusPx(theme.radiusStyle)
  const headingClass =
    theme.fontStyle === 'editorial'
      ? 'font-display'
      : theme.fontStyle === 'bold'
      ? 'font-sans font-black uppercase tracking-tight'
      : 'font-sans font-semibold tracking-tight'

  const applyPalette = (paletteId: string) => {
    const p = COLOR_PALETTE_PRESETS.find((x) => x.id === paletteId)
    if (!p) return
    setTheme((prev) => ({
      ...prev,
      paletteId: p.id,
      primaryColor: p.primaryColor,
      accentColor: p.accentColor,
      backgroundColor: p.backgroundColor,
      surfaceColor: p.surfaceColor,
      textColor: p.textColor,
      darkBgColor: p.darkBgColor,
    }))
  }

  const applyLayout = (layoutId: string) => {
    const l = LAYOUT_TEMPLATES.find((x) => x.id === layoutId)
    if (!l) return
    const p = COLOR_PALETTE_PRESETS.find((x) => x.id === l.recommendedPaletteId)
    setTheme((prev) => ({
      ...prev,
      layoutId: l.id,
      fontStyle: l.fontStyle,
      radiusStyle: l.radiusStyle,
      ...(p
        ? {
            paletteId: p.id,
            primaryColor: p.primaryColor,
            accentColor: p.accentColor,
            backgroundColor: p.backgroundColor,
            surfaceColor: p.surfaceColor,
            textColor: p.textColor,
            darkBgColor: p.darkBgColor,
          }
        : {}),
    }))
  }

  const updateColor = (key: keyof ThemeSettings, value: string) => {
    setTheme((prev) => ({ ...prev, paletteId: 'custom', [key]: value }))
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setStatus(null)
    startTransition(async () => {
      const res = await saveThemeSettings(theme)
      if (res.error) {
        setStatus({ type: 'error', text: res.error })
      } else {
        setStatus({
          type: 'success',
          text: 'Theme & layout saved! Visit your storefront to see the new look.',
        })
      }
    })
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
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

      {/* Live Preview */}
      <div
        className="overflow-hidden border border-gray-200 shadow-sm"
        style={{
          backgroundColor: theme.backgroundColor,
          color: theme.textColor,
          borderRadius: radiusPx,
        }}
      >
        <div
          className="px-5 py-3 flex items-center justify-between text-white"
          style={{ backgroundColor: theme.darkBgColor }}
        >
          <span className={`${headingClass} text-sm`}>{storeName}</span>
          <span
            className="text-[11px] font-semibold px-3 py-1 text-white"
            style={{ backgroundColor: theme.primaryColor, borderRadius: radiusPx }}
          >
            Shop Now
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1"
            style={{ color: theme.accentColor }}
          >
            Live Storefront Preview
          </p>
          <h3 className={`${headingClass} text-2xl mb-4`} style={{ color: theme.textColor }}>
            Featured Collection
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {['Signature Item', 'New Arrival', 'Bestseller'].map((label, i) => (
              <div
                key={label}
                className="p-3 border border-black/10"
                style={{ backgroundColor: theme.surfaceColor, borderRadius: radiusPx }}
              >
                <div
                  className="h-16 mb-2.5 flex items-center justify-center text-white/80 text-xs font-medium"
                  style={{
                    backgroundColor: i % 2 === 0 ? theme.darkBgColor : theme.primaryColor,
                    borderRadius: radiusPx,
                  }}
                >
                  {label}
                </div>
                <div className="text-xs font-semibold truncate">{label}</div>
                <div className="text-[11px] font-bold mt-0.5" style={{ color: theme.accentColor }}>
                  ₦25,000
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Layout & Style Templates */}
      <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <LayoutTemplate size={18} className="text-[#B8882C]" />
          <h2 className="text-lg font-bold text-gray-900">1. Choose a Layout &amp; Style Template</h2>
        </div>
        <p className="text-xs text-gray-500">
          Pick a vibe tailored to what you sell. Selecting a template also applies its matching colour palette (you can tweak colours below).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LAYOUT_TEMPLATES.map((tpl) => {
            const active = theme.layoutId === tpl.id
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyLayout(tpl.id)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active
                    ? 'border-black bg-black text-white shadow-sm'
                    : 'border-gray-200 hover:border-gray-400 bg-white text-gray-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm">{tpl.name}</span>
                  {tpl.id === 'editorial' && (
                    <span
                      className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                        active ? 'bg-[#D4AF37] text-black' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      Default
                    </span>
                  )}
                </div>
                <p className={`text-[11px] font-medium mb-1.5 ${active ? 'text-[#D4AF37]' : 'text-[#B8882C]'}`}>
                  Best for: {tpl.bestFor}
                </p>
                <p className={`text-xs leading-relaxed ${active ? 'text-white/75' : 'text-gray-500'}`}>
                  {tpl.description}
                </p>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              Typography Style
            </label>
            <select
              value={theme.fontStyle}
              onChange={(e) => setTheme({ ...theme, fontStyle: e.target.value as FontStyleId })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm bg-white"
            >
              <option value="editorial">Editorial Serif (Classic &amp; Luxury)</option>
              <option value="modern">Modern Sans (Clean &amp; Minimal)</option>
              <option value="bold">Bold Display (Uppercase &amp; Impactful)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              Card &amp; Button Corners
            </label>
            <select
              value={theme.radiusStyle}
              onChange={(e) => setTheme({ ...theme, radiusStyle: e.target.value as RadiusStyleId })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm bg-white"
            >
              <option value="sharp">Sharp (2px — Luxury Editorial)</option>
              <option value="soft">Soft (8px — Modern Clean)</option>
              <option value="rounded">Rounded (16px — Friendly Boutique)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Colour Templates */}
      <section className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-[#B8882C]" />
            <h2 className="text-lg font-bold text-gray-900">2. Colour Palette &amp; Custom Tweaks</h2>
          </div>
          <button
            type="button"
            onClick={() => setTheme(DEFAULT_THEME_SETTINGS)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-black"
          >
            <RotateCcw size={13} /> Reset to Default
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COLOR_PALETTE_PRESETS.map((p) => {
            const active = theme.paletteId === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPalette(p.id)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active ? 'border-black ring-2 ring-black/10' : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  {[p.primaryColor, p.accentColor, p.backgroundColor, p.darkBgColor].map((c, idx) => (
                    <span
                      key={idx}
                      className="w-5 h-5 rounded-full border border-black/10"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  {p.id === 'default' && (
                    <span className="ml-auto text-[10px] uppercase font-semibold text-gray-500">
                      Default
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-gray-900">{p.name}</div>
                <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">{p.description}</div>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
          {COLOR_FIELDS.map((field) => {
            const val = String(theme[field.key] || '#000000')
            return (
              <div key={field.key} className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700">{field.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer bg-white p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gray-300 text-xs font-mono uppercase"
                  />
                </div>
                <p className="text-[10px] text-gray-400">{field.hint}</p>
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto px-8 py-3 rounded-lg bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : 'Save Appearance & Theme'}
        </button>
      </div>
    </form>
  )
}
