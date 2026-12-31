'use client'

import { useState, useTransition } from 'react'
import {
  Check,
  Eye,
  Heart,
  Home,
  LayoutTemplate,
  Monitor,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Truck,
  X,
} from 'lucide-react'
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
  { key: 'primaryColor', label: 'Primary Color', hint: 'Buttons & badges' },
  { key: 'accentColor', label: 'Accent Color', hint: 'Highlights & dividers' },
  { key: 'backgroundColor', label: 'Background', hint: 'Main page canvas' },
  { key: 'surfaceColor', label: 'Card Surface', hint: 'Cards & panels' },
  { key: 'textColor', label: 'Text Color', hint: 'Headings & body' },
  { key: 'darkBgColor', label: 'Dark / Footer', hint: 'Hero & footer' },
]

export interface PreviewCategory {
  name: string
  slug: string
  description: string
  mediaUrl: string
}

export interface PreviewProduct {
  id: string
  name: string
  priceKobo: number
  categoryName: string
  imageUrl: string
}

export interface PreviewHeroSettings {
  eyebrow?: string
  headline?: string
  subtext?: string
  ctaLabel?: string
}

function formatPreviewPrice(kobo: number): string {
  const naira = Math.round((Number(kobo) || 0) / 100)
  return `₦${naira.toLocaleString('en-NG')}`
}

function DetailedPreview({
  theme,
  storeName,
  storeTagline,
  storeLogoUrl,
  heroSettings,
  categories,
  products,
  mode,
}: {
  theme: ThemeSettings
  storeName: string
  storeTagline: string
  storeLogoUrl: string
  heroSettings: PreviewHeroSettings
  categories: PreviewCategory[]
  products: PreviewProduct[]
  mode: 'desktop' | 'mobile'
}) {
  const isMobile = mode === 'mobile'
  const radiusPx = getRadiusPx(theme.radiusStyle)
  const headingClass =
    theme.fontStyle === 'editorial'
      ? 'font-display'
      : theme.fontStyle === 'bold'
      ? 'font-sans font-black uppercase tracking-tight'
      : 'font-sans font-semibold tracking-tight'

  const displayCategories: PreviewCategory[] =
    categories.length > 0
      ? categories
      : [
          { name: 'General', slug: 'general', description: 'Everyday essentials', mediaUrl: '' },
          { name: 'New In', slug: 'new-in', description: 'Latest arrivals', mediaUrl: '' },
          { name: 'Featured', slug: 'featured', description: 'Top picks', mediaUrl: '' },
        ]

  const displayProducts: PreviewProduct[] =
    products.length > 0
      ? products
      : [
          { id: '1', name: 'Signature Piece', priceKobo: 2500000, categoryName: 'General', imageUrl: '' },
          { id: '2', name: 'Classic Drop', priceKobo: 1850000, categoryName: 'New In', imageUrl: '' },
          { id: '3', name: 'Studio Pick', priceKobo: 3200000, categoryName: 'Featured', imageUrl: '' },
          { id: '4', name: 'Daily Essential', priceKobo: 1500000, categoryName: 'General', imageUrl: '' },
        ]

  const visibleProducts = isMobile ? displayProducts.slice(0, 4) : displayProducts.slice(0, 6)
  const fakeDomain = `${storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'my-store'}.obeystore.site`
  const heroEyebrow = heroSettings.eyebrow?.trim() || storeName
  const heroHeadline = (heroSettings.headline?.trim() || `Welcome to ${storeName}`).replace(/\*/g, '')
  const heroSubtext = heroSettings.subtext?.trim() || storeTagline || `Discover quality products curated by ${storeName}.`
  const heroCta = heroSettings.ctaLabel?.trim() || 'Shop Now'
  const featuredImg = displayProducts[0]?.imageUrl || ''

  return (
    <div
      className={`mx-auto overflow-hidden border border-black/15 shadow-lg transition-all duration-300 flex flex-col ${
        isMobile ? 'max-w-[330px] rounded-[28px] border-[6px] border-neutral-900' : 'w-full rounded-xl'
      }`}
      style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}
    >
      {/* ── CHROME BAR ── */}
      {isMobile ? (
        <div className="bg-neutral-900 text-white/80 px-4 py-1 flex items-center justify-between text-[9px] font-medium shrink-0">
          <span>9:41</span>
          <span className="w-12 h-2.5 rounded-full bg-neutral-800" />
          <span>5G 100%</span>
        </div>
      ) : (
        <div className="bg-neutral-100 border-b border-black/10 px-3 py-1.5 flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 bg-white border border-black/10 rounded-md px-2.5 py-0.5 text-[9px] text-neutral-500 truncate text-center">
            {fakeDomain}
          </div>
          <Search size={10} className="text-neutral-400" />
        </div>
      )}
      <div className={`overflow-y-auto overscroll-contain ${isMobile ? 'max-h-[60vh]' : 'max-h-[460px]'}`}>
      {/* ── HEADER PREVIEW ── */}
      {theme.layoutId === 'streetwear' && (
        <div>
          <div
            className="text-[8px] font-black uppercase tracking-[0.2em] text-center py-1 text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            NEW DROP LIVE · {storeName.toUpperCase()}
          </div>
          <div
            className="px-3 py-2 flex items-center justify-between text-white border-b border-white/10"
            style={{ backgroundColor: theme.darkBgColor }}
          >
            <span className="font-black text-xs uppercase tracking-tighter truncate">{storeName}</span>
            <span
              className="text-[9px] font-black uppercase px-2 py-1 text-black"
              style={{ backgroundColor: theme.accentColor }}
            >
              BAG [2]
            </span>
          </div>
        </div>
      )}

      {theme.layoutId === 'minimal' && (
        <div
          className="px-3 py-2.5 flex items-center justify-between border-b border-black/10"
          style={{ backgroundColor: theme.backgroundColor }}
        >
          <div className="flex items-center gap-3">
            <span className="font-semibold text-xs tracking-tight truncate">{storeName}</span>
            {!isMobile && (
              <span className="text-[10px] opacity-60 flex gap-2">
                <span>Shop</span>
                <span>General</span>
              </span>
            )}
          </div>
          <span
            className="text-[9px] font-semibold px-2.5 py-1 rounded-full text-white flex items-center gap-1"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <ShoppingBag size={10} /> Cart (2)
          </span>
        </div>
      )}

      {theme.layoutId === 'boutique' && (
        <div
          className="px-3 py-2.5 grid grid-cols-3 items-center border-b border-black/5"
          style={{ backgroundColor: theme.surfaceColor }}
        >
          <span className="text-[9px] opacity-60 uppercase tracking-wider truncate">
            {isMobile ? 'Shop' : 'Shop · New'}
          </span>
          <span className="font-display text-xs font-bold text-center truncate">{storeName}</span>
          <div className="flex items-center justify-end gap-1.5">
            <span className="w-5 h-5 rounded-full bg-black/5 flex items-center justify-center">
              <Heart size={10} />
            </span>
            <span
              className="w-5 h-5 rounded-full text-white flex items-center justify-center"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <ShoppingBag size={10} />
            </span>
          </div>
        </div>
      )}

      {(theme.layoutId === 'editorial' || theme.layoutId === 'luxury-dark') && (
        <div
          className="px-3.5 py-2.5 flex items-center justify-between text-white border-b border-white/10"
          style={{ backgroundColor: theme.darkBgColor }}
        >
          <span className={`${headingClass} text-xs truncate`}>{storeName}</span>
          <div className="flex items-center gap-2 text-white/80">
            <Heart size={11} />
            <ShoppingBag size={11} />
          </div>
        </div>
      )}

      {/* ── HERO PREVIEW ── */}
      {theme.layoutId === 'minimal' && (
        <div className={`p-3.5 grid gap-3 items-center ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="space-y-1.5">
            <span
              className="inline-block text-[8px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border"
              style={{ borderColor: theme.accentColor, color: theme.accentColor }}
            >
              {heroEyebrow}
            </span>
            <h4 className={`${headingClass} text-lg leading-tight line-clamp-2`}>{heroHeadline}</h4>
            <p className="text-[10px] opacity-65 line-clamp-2">{heroSubtext}</p>
            <span
              className="inline-block mt-1 px-3 py-1 rounded-full text-[9px] font-semibold text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {heroCta} →
            </span>
          </div>
          <div
            className="h-28 rounded-xl border border-black/10 overflow-hidden flex items-center justify-center text-[10px] opacity-70"
            style={{ backgroundColor: theme.surfaceColor }}
          >
            {featuredImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={featuredImg} alt={displayProducts[0]?.name || storeName} className="w-full h-full object-cover" />
            ) : (
              <span>{storeName}</span>
            )}
          </div>
        </div>
      )}

      {theme.layoutId === 'streetwear' && (
        <div className="p-4 text-white border-b-2 border-black" style={{ backgroundColor: theme.darkBgColor }}>
          <span
            className="inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 text-black mb-1.5"
            style={{ backgroundColor: theme.accentColor }}
          >
            {heroEyebrow}
          </span>
          <h4 className="text-xl font-black uppercase tracking-tighter leading-none mb-1.5 line-clamp-2">
            {heroHeadline}
          </h4>
          <p className="text-[9px] text-white/75 uppercase tracking-wide mb-2.5 line-clamp-2">{heroSubtext}</p>
          <span
            className="inline-block px-3 py-1 text-[9px] font-black uppercase text-white border border-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {heroCta} →
          </span>
        </div>
      )}

      {theme.layoutId === 'boutique' && (
        <div className="p-3">
          <div
            className="rounded-2xl p-4 text-center border border-black/5 shadow-sm"
            style={{ backgroundColor: theme.surfaceColor }}
          >
            <span
              className="inline-block px-2.5 py-0.5 rounded-full text-[8px] font-semibold uppercase tracking-widest text-white mb-1.5"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {heroEyebrow}
            </span>
            <h4 className="font-display text-lg font-bold leading-tight mb-1 line-clamp-2">{heroHeadline}</h4>
            <p className="text-[9px] opacity-65 mb-2 line-clamp-2">{heroSubtext}</p>
            <span
              className="inline-block px-3.5 py-1 rounded-full text-[9px] font-semibold text-white"
              style={{ backgroundColor: theme.darkBgColor }}
            >
              {heroCta}
            </span>
          </div>
        </div>
      )}

      {(theme.layoutId === 'editorial' || theme.layoutId === 'luxury-dark') && (
        <div
          className="px-4 py-6 text-white"
          style={{
            background: `radial-gradient(ellipse at 75% 50%, color-mix(in srgb, ${theme.primaryColor} 38%, ${theme.darkBgColor}) 0%, ${theme.darkBgColor} 70%)`,
          }}
        >
          <p className="text-[8px] uppercase tracking-[0.25em] mb-1" style={{ color: theme.accentColor }}>
            {heroEyebrow}
          </p>
          <h4 className={`${headingClass} text-xl leading-tight mb-1.5 line-clamp-2`}>{heroHeadline}</h4>
          <p className="text-[9px] text-white/75 mb-2.5 max-w-[260px] line-clamp-2">{heroSubtext}</p>
          <span
            className="inline-block px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-black"
            style={{ backgroundColor: theme.accentColor, borderRadius: radiusPx }}
          >
            {heroCta}
          </span>
        </div>
      )}

      {/* ── CATEGORY PREVIEW ── */}
      <div className="px-3.5 pt-3 pb-1">
        {theme.layoutId === 'minimal' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[{ name: 'All', slug: 'all', description: '', mediaUrl: '' }, ...displayCategories].map((c, i) => (
              <span
                key={c.slug}
                className="shrink-0 text-[9px] px-2.5 py-1 rounded-full border border-black/15 font-medium"
                style={
                  i === 0
                    ? { backgroundColor: theme.textColor, color: theme.backgroundColor }
                    : { backgroundColor: theme.surfaceColor }
                }
              >
                {c.name}
              </span>
            ))}
          </div>
        )}

        {theme.layoutId === 'boutique' && (
          <div className="flex justify-center gap-3 pb-1 overflow-x-auto">
            {displayCategories.slice(0, 4).map((c) => (
              <div key={c.slug} className="flex flex-col items-center gap-1 shrink-0">
                <div
                  className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-white text-[10px] font-bold overflow-hidden"
                  style={{
                    borderColor: theme.accentColor,
                    backgroundColor: theme.primaryColor,
                    backgroundImage: c.mediaUrl ? `url(${c.mediaUrl})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {!c.mediaUrl && c.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-[8px] font-medium max-w-[54px] truncate">{c.name}</span>
              </div>
            ))}
          </div>
        )}

        {theme.layoutId === 'streetwear' && (
          <div className="grid grid-cols-2 gap-1.5">
            {displayCategories.slice(0, 4).map((c) => (
              <div
                key={c.slug}
                className="px-2.5 py-4 border-2 border-black text-white text-[10px] font-black uppercase relative overflow-hidden"
                style={{
                  backgroundColor: theme.darkBgColor,
                  backgroundImage: c.mediaUrl ? `url(${c.mediaUrl})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {c.mediaUrl && <span className="absolute inset-0 bg-black/45" />}
                <span className="relative z-10">{c.name} →</span>
              </div>
            ))}
          </div>
        )}

        {theme.layoutId === 'luxury-dark' && (
          <div className="grid grid-cols-3 gap-1.5">
            {displayCategories.slice(0, 2).map((c, i) => (
              <div
                key={c.slug}
                className={`px-2.5 py-4 border border-white/15 text-white text-[9px] font-display font-bold relative overflow-hidden ${
                  i === 0 ? 'col-span-2' : ''
                }`}
                style={{
                  backgroundColor: theme.surfaceColor,
                  backgroundImage: c.mediaUrl ? `url(${c.mediaUrl})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {c.mediaUrl && <span className="absolute inset-0 bg-black/50" />}
                <span className="relative z-10">{c.name}</span>
              </div>
            ))}
          </div>
        )}

        {theme.layoutId === 'editorial' && (
          <div className={`grid gap-1.5 ${displayCategories.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
            {displayCategories.slice(0, 4).map((c) => (
              <div
                key={c.slug}
                className="px-2 py-4 text-white text-[9px] font-display font-bold flex items-end relative overflow-hidden"
                style={{
                  background: c.mediaUrl
                    ? `url(${c.mediaUrl}) center/cover`
                    : `linear-gradient(145deg, ${theme.darkBgColor}, ${theme.primaryColor})`,
                  borderRadius: radiusPx,
                }}
              >
                {c.mediaUrl && <span className="absolute inset-0 bg-black/40" />}
                <span className="relative z-10 truncate">{c.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── PRODUCT CARDS PREVIEW ── */}
      <div className="px-3.5 pt-2 pb-3.5">
        <div className="flex items-center justify-between mb-2">
          <span className={`${headingClass} text-[10px] tracking-wide`}>Featured Products</span>
          <span className="text-[8px] font-medium opacity-60 underline">View All</span>
        </div>
        <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {visibleProducts.map((p, i) => (
            <div
              key={p.name}
              className={`overflow-hidden flex flex-col relative ${
                theme.layoutId === 'streetwear'
                  ? 'border-2 border-black'
                  : theme.layoutId === 'boutique'
                  ? 'rounded-2xl p-2 border border-black/5 shadow-sm text-center'
                  : theme.layoutId === 'luxury-dark'
                  ? 'border border-white/15'
                  : 'border border-black/10 p-2'
              }`}
              style={{
                backgroundColor: theme.surfaceColor,
                borderRadius: theme.layoutId === 'boutique' ? '14px' : radiusPx,
              }}
            >
              <div
                className="h-24 flex items-center justify-center text-[8px] text-white/75 font-medium relative overflow-hidden"
                style={{
                  background: p.imageUrl
                    ? undefined
                    : `linear-gradient(135deg, ${i % 2 === 0 ? theme.darkBgColor : theme.primaryColor} 0%, ${theme.accentColor}99 100%)`,
                  borderRadius:
                    theme.layoutId === 'streetwear'
                      ? '0px'
                      : theme.layoutId === 'boutique'
                      ? '10px'
                      : radiusPx,
                }}
              >
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <span>Product</span>
                )}
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white/85 text-black flex items-center justify-center">
                  <Heart size={8} />
                </span>
                {i === 0 && (
                  <span
                    className="absolute top-1 left-1 px-1.5 py-0.5 text-[7px] font-bold uppercase text-white rounded"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    New
                  </span>
                )}
              </div>

              {theme.layoutId === 'streetwear' && (
                <div
                  className="text-center text-[8px] font-black uppercase py-1 text-white border-y-2 border-black"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  QUICK ADD
                </div>
              )}

              <div className={theme.layoutId === 'streetwear' || theme.layoutId === 'luxury-dark' ? 'p-2' : 'pt-2'}>
                <div className="text-[7px] uppercase tracking-wider opacity-50 truncate">
                  {p.categoryName || displayCategories[i % displayCategories.length]?.name || 'Shop'}
                </div>
                <div className="text-[10px] font-semibold truncate">{p.name}</div>
                <div className="text-[9px] font-bold" style={{ color: theme.accentColor }}>
                  {formatPreviewPrice(p.priceKobo)}
                </div>

                {theme.layoutId === 'minimal' && (
                  <div className="mt-1.5 text-center text-[8px] font-semibold py-1 rounded border border-black/15">
                    + Add to Cart
                  </div>
                )}
                {theme.layoutId === 'boutique' && (
                  <div
                    className="mt-1.5 text-center text-[8px] font-semibold py-1 rounded-full text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    Add to Bag
                  </div>
                )}
                {theme.layoutId === 'luxury-dark' && (
                  <div className="mt-1.5 text-center text-[7px] uppercase tracking-widest py-1 border border-white/25 text-white">
                    Add
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── TRUST STRIP ── */}
      <div
        className="px-3.5 py-2 border-y border-black/10 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[8px]"
        style={{ backgroundColor: theme.surfaceColor }}
      >
        <div className="flex items-center gap-1.5">
          <Truck size={11} style={{ color: theme.primaryColor }} />
          <span className="font-medium opacity-80">Fast Delivery</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={11} style={{ color: theme.primaryColor }} />
          <span className="font-medium opacity-80">Secure Pay</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          <Heart size={11} style={{ color: theme.primaryColor }} />
          <span className="font-medium opacity-80">Quality Assured</span>
        </div>
      </div>

      {/* ── FOOTER PREVIEW ── */}
      <div
        className="px-3.5 py-3 text-[8px] text-white/70 space-y-2"
        style={{ backgroundColor: theme.darkBgColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 max-w-[140px]">
            <div className={`${headingClass} text-[10px] text-white`}>{storeName}</div>
            <div className="text-[7px] text-white/50">Curated storefront powered by Obey Store.</div>
          </div>
          <div className="flex gap-4 text-[7px]">
            <div className="space-y-0.5">
              <div className="text-white/90 font-semibold">Shop</div>
              <div>All Items</div>
              <div>New In</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-white/90 font-semibold">Help</div>
              <div>Contact</div>
              <div>Delivery</div>
            </div>
          </div>
        </div>
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[7px] text-white/50">
          <span>© {new Date().getFullYear()} {storeName}</span>
          <span style={{ color: theme.accentColor }}>Obey Store</span>
        </div>
      </div>
      </div>{/* end scrollable viewport */}

      {/* Streetwear mobile dock preview */}
      {theme.layoutId === 'streetwear' && isMobile && (
        <div
          className="m-2 rounded-xl px-2 py-1.5 flex items-center justify-around text-white text-[8px] font-bold uppercase shrink-0"
          style={{ backgroundColor: theme.darkBgColor }}
        >
          <span className="flex flex-col items-center gap-0.5"><Home size={11} />Home</span>
          <span className="flex flex-col items-center gap-0.5"><Store size={11} />Shop</span>
          <span className="flex flex-col items-center gap-0.5"><Heart size={11} />Saved</span>
          <span className="flex flex-col items-center gap-0.5" style={{ color: theme.accentColor }}>
            <ShoppingBag size={11} />Bag
          </span>
        </div>
      )}
    </div>
  )
}

export default function ThemeCustomizerClient({
  initialTheme,
  storeName,
  storeTagline = '',
  storeLogoUrl = '',
  heroSettings = {},
  previewCategories = [],
  previewProducts = [],
}: {
  initialTheme: ThemeSettings
  storeName: string
  storeTagline?: string
  storeLogoUrl?: string
  heroSettings?: PreviewHeroSettings
  previewCategories?: PreviewCategory[]
  previewProducts?: PreviewProduct[]
}) {
  const [theme, setTheme] = useState<ThemeSettings>(initialTheme)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [showMobilePreview, setShowMobilePreview] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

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
    <form onSubmit={handleSave} className="space-y-6 pb-24 sm:pb-6">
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

      {/* Detailed Live Preview with Desktop / Mobile Switch */}
      <section className="bg-gray-100/80 rounded-xl border border-gray-200 p-3 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Live Homepage Preview ({LAYOUT_TEMPLATES.find((l) => l.id === theme.layoutId)?.name})
          </span>
          <div className="inline-flex rounded-lg bg-white border border-gray-200 p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                previewMode === 'desktop' ? 'bg-black text-white' : 'text-gray-600'
              }`}
            >
              <Monitor size={13} /> <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                previewMode === 'mobile' ? 'bg-black text-white' : 'text-gray-600'
              }`}
            >
              <Smartphone size={13} /> <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>
        </div>

        <DetailedPreview
          theme={theme}
          storeName={storeName}
          storeTagline={storeTagline}
          storeLogoUrl={storeLogoUrl}
          heroSettings={heroSettings}
          categories={previewCategories}
          products={previewProducts}
          mode={previewMode}
        />
      </section>

      {/* Layout & Style Templates */}
      <section className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <LayoutTemplate size={18} className="text-[#B8882C]" />
          <h2 className="text-base sm:text-lg font-bold text-gray-900">1. Layout &amp; UX Template</h2>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {LAYOUT_TEMPLATES.map((tpl) => {
            const active = theme.layoutId === tpl.id
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyLayout(tpl.id)}
                className={`shrink-0 w-[82vw] max-w-[290px] sm:w-auto sm:max-w-none snap-start text-left p-4 rounded-xl border transition-all ${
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
                <p className={`text-[11px] font-medium mb-1 ${active ? 'text-[#D4AF37]' : 'text-[#B8882C]'}`}>
                  Best for: {tpl.bestFor}
                </p>
                <p className={`text-xs leading-relaxed ${active ? 'text-white/75' : 'text-gray-500'}`}>
                  {tpl.description}
                </p>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-gray-100">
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
      <section className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-[#B8882C]" />
            <h2 className="text-base sm:text-lg font-bold text-gray-900">2. Colour Palette</h2>
          </div>
          <button
            type="button"
            onClick={() => setTheme(DEFAULT_THEME_SETTINGS)}
            className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-black"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_PALETTE_PRESETS.map((p) => {
            const active = theme.paletteId === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPalette(p.id)}
                className={`shrink-0 w-[76vw] max-w-[260px] sm:w-auto sm:max-w-none snap-start text-left p-3 rounded-xl border transition-all ${
                  active ? 'border-black ring-2 ring-black/10' : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1.5">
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

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-gray-100">
          {COLOR_FIELDS.map((field) => {
            const val = String(theme[field.key] || '#000000')
            return (
              <div key={field.key} className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700">{field.label}</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="w-9 h-9 rounded-lg border border-gray-300 cursor-pointer bg-white p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => updateColor(field.key, e.target.value)}
                    className="flex-1 min-w-0 px-2 py-2 rounded-lg border border-gray-300 text-[11px] font-mono uppercase"
                  />
                </div>
                <p className="text-[10px] text-gray-400 truncate">{field.hint}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Sticky mobile save & preview bar / standard desktop button */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-gray-200 p-3 flex items-center gap-2 sm:static sm:bg-transparent sm:border-0 sm:p-0 sm:justify-end">
        <button
          type="button"
          onClick={() => setShowMobilePreview(true)}
          className="sm:hidden inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm font-semibold shrink-0"
        >
          <Eye size={16} /> Preview
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 sm:flex-none sm:w-auto px-6 sm:px-8 py-3 rounded-lg bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Saving...' : 'Save Theme'}
        </button>
      </div>

      {/* Full-screen Mobile Preview Modal */}
      {showMobilePreview && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:hidden">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-gray-100 rounded-2xl p-3 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Live Preview
              </span>
              <button
                type="button"
                onClick={() => setShowMobilePreview(false)}
                className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-700"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <DetailedPreview
              theme={theme}
              storeName={storeName}
              storeTagline={storeTagline}
              storeLogoUrl={storeLogoUrl}
              heroSettings={heroSettings}
              categories={previewCategories}
              products={previewProducts}
              mode="mobile"
            />
          </div>
        </div>
      )}
    </form>
  )
}
