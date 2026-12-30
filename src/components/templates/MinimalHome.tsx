import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import { MinimalHero } from './MinimalHero'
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
  sliderConfig,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  const featured = products[0]
  const featuredImg = getProductImage(featured)
  const spotlight = products[1]
  const spotlightImg = getProductImage(spotlight)
  const catalogProducts = products.slice(0, 8)
  const visualCategories = categories.slice(0, 4)

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* ── Hero: Asymmetric Swiss Grid (supports configured heroSettings.slides + sliderConfig.media) ── */}
      <MinimalHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        featured={featured}
        featuredImg={featuredImg}
        productCount={products.length}
        categoryCount={categories.length}
        basePath={basePath}
      />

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
              {visualCategories.map((cat, idx) => {
                const hasImage = Boolean(cat.mediaUrl && !cat.isVideo)
                const fallbackGradients = [
                  `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.primaryColor}14 100%)`,
                  `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.accentColor}18 100%)`,
                  `linear-gradient(145deg, ${theme.primaryColor}0E 0%, ${theme.surfaceColor} 65%, ${theme.accentColor}14 100%)`,
                  `linear-gradient(145deg, ${theme.accentColor}12 0%, ${theme.surfaceColor} 60%, ${theme.primaryColor}14 100%)`,
                ]
                return (
                  <Link
                    key={cat.slug}
                    href={`${basePath}/shop/category/${cat.slug}`}
                    className="group relative aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden border border-black/10 p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    style={{
                      background: hasImage
                        ? theme.surfaceColor
                        : fallbackGradients[idx % fallbackGradients.length],
                    }}
                  >
                    {hasImage ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cat.mediaUrl}
                          alt={cat.name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
                      </>
                    ) : (
                      <>
                        {/* Subtle watermark index for polished no-image cards */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none select-none absolute -bottom-3 -right-1 text-[5rem] sm:text-[5.5rem] font-semibold leading-none tracking-tighter opacity-[0.06] transition-transform duration-500 group-hover:scale-105"
                        >
                          0{idx + 1}
                        </span>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-30 transition-opacity duration-300 group-hover:opacity-50"
                          style={{
                            backgroundColor: idx % 2 === 0 ? theme.primaryColor : theme.accentColor,
                          }}
                        />
                      </>
                    )}

                    {/* Top row: index badge + arrow circle */}
                    <div
                      className={`relative z-10 flex items-center justify-between ${
                        hasImage ? 'text-white' : ''
                      }`}
                    >
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border ${
                          hasImage
                            ? 'border-white/25 bg-black/25 backdrop-blur-sm text-white/90'
                            : 'border-black/10 bg-white/70 opacity-75'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          hasImage
                            ? 'border-white/30 bg-white/15 backdrop-blur-sm text-white group-hover:bg-white group-hover:text-black'
                            : 'border-black/15 bg-white/80 group-hover:bg-black group-hover:text-white group-hover:border-black'
                        }`}
                      >
                        <ArrowUpRight size={14} />
                      </span>
                    </div>

                    {/* Bottom row: title + short description */}
                    <div className={`relative z-10 ${hasImage ? 'text-white' : ''}`}>
                      <p className="text-base sm:text-lg font-semibold tracking-tight leading-snug">
                        {cat.name}
                      </p>
                      <p
                        className={`text-[11px] sm:text-xs mt-1 line-clamp-1 ${
                          hasImage ? 'text-white/75' : 'opacity-55'
                        }`}
                      >
                        {cat.description || `Explore ${cat.name}`}
                      </p>
                    </div>
                  </Link>
                )
              })}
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

