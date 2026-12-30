import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

function getProductImage(product: any): string | undefined {
  return (
    product?.product_images?.find((x: any) => x.is_primary)?.url ||
    product?.product_images?.[0]?.url
  )
}

export default function MinimalHome({
  store,
  theme,
  heroSettings,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  const headline = (heroSettings.headline || `Objects made for\neveryday clarity.`).replace(/\*/g, '')
  const subtext =
    heroSettings.subtext ||
    store.tagline ||
    `Thoughtfully selected essentials from ${store.name} — stripped of excess, built to last.`
  const ctaLabel = heroSettings.ctaLabel || 'Shop Collection'
  const ctaHref = `${basePath}${heroSettings.ctaHref || '/shop'}`

  const featured = products[0]
  const featuredImg = getProductImage(featured)
  const spotlight = products[1]
  const spotlightImg = getProductImage(spotlight)
  const catalogProducts = products.slice(0, 8)
  const visualCategories = categories.slice(0, 4)

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* ── Hero: Asymmetric Swiss Grid ── */}
      <section className="border-b border-black/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-20 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: theme.accentColor }}
              />
              <span>{heroSettings.eyebrow || `${store.name} · New Season`}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.03em] leading-[1.04] whitespace-pre-line">
              {headline}
            </h1>

            <p className="text-base sm:text-[17px] opacity-65 max-w-md leading-relaxed font-normal">
              {subtext}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98]"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <span>{ctaLabel}</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href={`${basePath}/shop`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium border border-black/15 hover:border-black/40 transition-colors"
              >
                <span>All Products</span>
                <span className="text-xs opacity-50">({products.length})</span>
              </Link>
            </div>

            <div className="pt-4 border-t border-black/10 flex flex-wrap gap-x-8 gap-y-2 text-xs opacity-60">
              <span>{products.length > 0 ? `${products.length}+ Curated Items` : 'Curated Catalog'}</span>
              <span>{categories.length > 0 ? `${categories.length} Categories` : 'Direct Checkout'}</span>
              <span>Nationwide Delivery</span>
            </div>
          </div>

          {/* Right Featured Frame */}
          <div className="lg:col-span-6">
            <div
              className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 group"
              style={{ backgroundColor: theme.surfaceColor }}
            >
              {featuredImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featuredImg}
                  alt={featured?.name || store.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center opacity-40">
                  <p className="text-3xl sm:text-4xl font-semibold tracking-tight">{store.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.25em] mt-3">Modern Minimal</p>
                </div>
              )}

              {featured && (
                <Link
                  href={`${basePath}/shop/${featured.slug}`}
                  className="absolute bottom-4 left-4 right-4 sm:left-5 sm:right-5 rounded-xl border border-black/10 px-4 py-3.5 flex items-center justify-between gap-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
                  style={{ backgroundColor: 'rgba(255,255,255,0.88)', color: '#111111' }}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/50">
                      Featured
                    </p>
                    <p className="text-sm font-medium truncate">{featured.name}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatPrice(featured.price_kobo)}
                    </span>
                    <span className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Minimal Value Strip ── */}
      <section className="border-b border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
          <div className="flex items-center gap-3">
            <Truck size={18} className="shrink-0 opacity-70" />
            <div>
              <p className="text-xs font-semibold tracking-tight">Fast Dispatch</p>
              <p className="text-[11px] opacity-55">Reliable delivery nationwide</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="shrink-0 opacity-70" />
            <div>
              <p className="text-xs font-semibold tracking-tight">Verified Quality</p>
              <p className="text-[11px] opacity-55">Carefully inspected before shipping</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles size={18} className="shrink-0 opacity-70" />
            <div>
              <p className="text-xs font-semibold tracking-tight">Simple Checkout</p>
              <p className="text-[11px] opacity-55">Smooth, transparent ordering</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Index Strip ── */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 md:pt-20">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-50 mb-1.5">
                Index
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Shop by Category
              </h2>
            </div>
            <Link
              href={`${basePath}/shop`}
              className="text-xs font-semibold uppercase tracking-[0.16em] opacity-70 hover:opacity-100 inline-flex items-center gap-1"
            >
              View all <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-4">
            <Link
              href={`${basePath}/shop`}
              className="shrink-0 px-4 py-2 rounded-full text-xs font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.textColor }}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`${basePath}/shop/category/${cat.slug}`}
                className="shrink-0 px-4 py-2 rounded-full text-xs font-medium border border-black/15 hover:border-black/45 transition-colors"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          {visualCategories.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-3">
              {visualCategories.map((cat, idx) => (
                <Link
                  key={cat.slug}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-black/10 flex flex-col justify-end p-4"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  {cat.mediaUrl && !cat.isVideo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.mediaUrl}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                  {cat.mediaUrl && !cat.isVideo ? (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                  ) : null}
                  <div
                    className={`relative z-10 flex items-center justify-between gap-2 ${
                      cat.mediaUrl && !cat.isVideo ? 'text-white' : ''
                    }`}
                  >
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.18em] opacity-65">
                        0{idx + 1}
                      </p>
                      <p className="text-sm font-semibold tracking-tight">{cat.name}</p>
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── Curated Product Grid ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24">
        <div className="flex items-end justify-between mb-9 pb-5 border-b border-black/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-50 mb-1.5">
              Catalog
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Latest Arrivals</h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-xs font-semibold uppercase tracking-[0.16em] opacity-70 hover:opacity-100 inline-flex items-center gap-1"
          >
            See all <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {catalogProducts.map((product: any) => {
            const img = getProductImage(product)
            return (
              <div key={product.id} className="group flex flex-col">
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="relative block aspect-[4/5] rounded-xl overflow-hidden border border-black/10 mb-3.5"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                      No Image
                    </div>
                  )}
                </Link>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`${basePath}/shop/${product.slug}`}
                      className="text-sm font-medium leading-snug hover:underline underline-offset-4 line-clamp-1"
                    >
                      {product.name}
                    </Link>
                  </div>
                  <p className="text-sm font-semibold tabular-nums opacity-75 mt-1">
                    {formatPrice(product.price_kobo)}
                  </p>
                  <QuickAddButton
                    product={product}
                    label="Add to Cart"
                    className="mt-3.5 w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium border border-black/15 hover:border-black hover:bg-black hover:text-white transition-colors"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── Editorial Split Spotlight ── */}
      {spotlight && (
        <section className="border-y border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-20 grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div
              className="relative aspect-[4/3] md:aspect-square rounded-2xl overflow-hidden border border-black/10"
              style={{ backgroundColor: theme.backgroundColor }}
            >
              {spotlightImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spotlightImg}
                  alt={spotlight.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm opacity-35">
                  {spotlight.name}
                </div>
              )}
            </div>

            <div className="space-y-5 max-w-md">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: theme.accentColor }}
              >
                In Focus
              </p>
              <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                {spotlight.name}
              </h3>
              <p className="text-sm sm:text-base opacity-65 leading-relaxed line-clamp-3">
                {spotlight.description ||
                  `A standout piece from ${store.name}, designed with clean proportions and everyday utility in mind.`}
              </p>
              <p className="text-xl font-semibold tabular-nums pt-1">
                {formatPrice(spotlight.price_kobo)}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <QuickAddButton
                  product={spotlight}
                  label="Add to Cart"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: theme.primaryColor }}
                />
                <Link
                  href={`${basePath}/shop/${spotlight.slug}`}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-medium border border-black/15 hover:border-black/40 transition-colors"
                >
                  View Details <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Calm Closing Statement ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] opacity-45 mb-3">
          {store.name}
        </p>
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight max-w-xl mx-auto leading-tight">
          Less noise, better things.
        </h2>
        <p className="text-sm sm:text-base opacity-60 max-w-md mx-auto mt-3 leading-relaxed">
          {store.tagline || `Explore the full ${store.name} catalog at your own pace.`}
        </p>
        <div className="mt-7">
          <Link
            href={`${basePath}/shop`}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium border border-black/20 hover:bg-black hover:text-white transition-colors"
          >
            Explore Full Catalog <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}

