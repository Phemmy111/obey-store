import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BadgeCheck, MessageCircle, ShieldCheck, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import { BoutiqueHero } from './BoutiqueHero'
import { CategoryCardMedia } from './CategoryCardMedia'
import type { TemplateHomeProps } from './types'

function getProductImage(product: any): string | undefined {
  return (
    product?.product_images?.find((x: any) => x.is_primary)?.url ||
    product?.product_images?.[0]?.url
  )
}

export default function BoutiqueHome({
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
  const spotlight = products[1] || products[0]
  const spotlightImg = getProductImage(spotlight)
  const lookbookCategories = categories.slice(0, 4)

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* 1. Full-Bleed Flawless-Inspired Hero */}
      <BoutiqueHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        featuredImg={featuredImg}
        basePath={basePath}
      />

      {/* 2. High-Trust 4-Column Bar */}
      <section className="border-b border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="flex items-center gap-3">
            <BadgeCheck size={19} className="shrink-0" style={{ color: theme.primaryColor }} />
            <div>
              <p className="text-xs font-semibold">Verified Quality</p>
              <p className="text-[11px] opacity-55">Curated with high standards</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck size={19} className="shrink-0" style={{ color: theme.primaryColor }} />
            <div>
              <p className="text-xs font-semibold">Fast Dispatch</p>
              <p className="text-[11px] opacity-55">Nationwide delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={19} className="shrink-0" style={{ color: theme.primaryColor }} />
            <div>
              <p className="text-xs font-semibold">Secure Checkout</p>
              <p className="text-[11px] opacity-55">Safe & transparent ordering</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MessageCircle size={19} className="shrink-0" style={{ color: theme.primaryColor }} />
            <div>
              <p className="text-xs font-semibold">Direct Support</p>
              <p className="text-[11px] opacity-55">Quick help when you need it</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Best Sellers / Curated Product Discovery Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-1.5"
              style={{ color: theme.primaryColor }}
            >
              Customer Favorites
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
              Best Sellers
            </h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-xs font-semibold uppercase tracking-[0.18em] border-b border-black/35 pb-1 self-start sm:self-auto hover:opacity-65 transition-opacity inline-flex items-center gap-1.5"
          >
            Shop All <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {products.slice(0, 8).map((product: any, idx: number) => {
            const img = getProductImage(product)
            return (
              <div key={product.id} className="group flex flex-col">
                <div
                  className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-black/5 mb-3.5"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  <Link href={`${basePath}/shop/${product.slug}`} className="block w-full h-full">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                        No Image
                      </div>
                    )}
                  </Link>

                  {/* Product badge (Flawless-style conversion nudge) */}
                  {idx < 2 && (
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm"
                      style={{ backgroundColor: theme.darkBgColor }}
                    >
                      {idx === 0 ? 'Bestseller' : 'New'}
                    </span>
                  )}

                  {/* Slide-up Quick Add on desktop hover */}
                  <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <QuickAddButton
                      product={product}
                      label="Quick Add"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold text-white shadow-md hover:opacity-95 transition-opacity cursor-pointer"
                      style={{ backgroundColor: theme.primaryColor }}
                    />
                  </div>
                </div>

                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="text-sm font-semibold leading-snug line-clamp-1 hover:underline underline-offset-4"
                >
                  {product.name}
                </Link>
                <p className="text-sm font-medium tabular-nums opacity-70 mt-0.5">
                  {formatPrice(product.price_kobo)}
                </p>

                {/* Mobile Quick Add */}
                <QuickAddButton
                  product={product}
                  label="Add to Bag"
                  className="sm:hidden mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: theme.primaryColor }}
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. Asymmetric Lookbook Promo Tiles */}
      {lookbookCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-1.5"
                style={{ color: theme.accentColor }}
              >
                Collections
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
                Shop by Mood
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {lookbookCategories.map((cat, idx) => {
              const hasMedia = Boolean((cat.mediaItems && cat.mediaItems.length > 0) || cat.mediaUrl)
              const fallbacks = [
                `linear-gradient(155deg, ${theme.darkBgColor} 0%, ${theme.primaryColor} 140%)`,
                `linear-gradient(155deg, ${theme.primaryColor} 0%, ${theme.darkBgColor} 120%)`,
                `linear-gradient(155deg, ${theme.darkBgColor} 0%, ${theme.accentColor}CC 150%)`,
                `linear-gradient(155deg, #1F1F1F 0%, ${theme.primaryColor}AA 150%)`,
              ]
              return (
                <Link
                  key={cat.slug}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className="group relative aspect-[4/5] md:aspect-[3/4] rounded-2xl overflow-hidden flex flex-col justify-between p-6 text-white transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background: hasMedia ? theme.darkBgColor : fallbacks[idx % fallbacks.length],
                  }}
                >
                  {hasMedia ? (
                    <CategoryCardMedia
                      items={cat.mediaItems}
                      mediaUrl={cat.mediaUrl}
                      isVideo={cat.isVideo}
                      alt={cat.name}
                      overlayClassName="bg-gradient-to-t from-black/75 via-black/25 to-black/15"
                      imgClassName="transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -bottom-4 right-4 font-display text-[6.5rem] font-normal leading-none text-white/[0.08]"
                    >
                      0{idx + 1}
                    </span>
                  )}

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-[10px] font-semibold uppercase tracking-[0.18em]">
                      0{idx + 1}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-2xl font-normal leading-tight">{cat.name}</h3>
                    <p className="text-xs text-white/75 mt-1.5 line-clamp-1">
                      {cat.description || `Discover ${cat.name}`}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* 5. High-Converting Editorial Split Spotlight */}
      {spotlight && (
        <section className="border-y border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative aspect-[4/5] sm:aspect-square rounded-3xl overflow-hidden border border-black/10">
              {spotlightImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spotlightImg}
                  alt={spotlight.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white font-display text-3xl"
                  style={{ backgroundColor: theme.darkBgColor }}
                >
                  {spotlight.name}
                </div>
              )}
            </div>

            <div className="space-y-6 max-w-lg">
              <span
                className="inline-block px-3.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.2em] text-white"
                style={{ backgroundColor: theme.primaryColor }}
              >
                Signature Spotlight
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.08]">
                {spotlight.name}
              </h2>
              <p className="text-sm sm:text-base opacity-70 leading-relaxed line-clamp-3">
                {spotlight.description ||
                  `One of our most-loved pieces at ${store.name}, thoughtfully crafted for everyday confidence.`}
              </p>

              <div className="space-y-3 pt-2 border-t border-black/10">
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[11px] font-semibold opacity-45">01</span>
                  <span>Quality-checked before every dispatch</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[11px] font-semibold opacity-45">02</span>
                  <span>Fast, trackable nationwide delivery</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[11px] font-semibold opacity-45">03</span>
                  <span>Smooth, direct checkout experience</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <span className="text-2xl font-semibold tabular-nums">
                  {formatPrice(spotlight.price_kobo)}
                </span>
                <QuickAddButton
                  product={spotlight}
                  label="Add to Bag"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: theme.darkBgColor }}
                />
                <Link
                  href={`${basePath}/shop/${spotlight.slug}`}
                  className="text-xs font-semibold uppercase tracking-[0.18em] border-b border-black/35 pb-0.5 hover:opacity-65 transition-opacity"
                >
                  Details
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Full-Width Closing Brand Banner */}
      <section
        className="text-white px-5 sm:px-8 py-20 md:py-24 text-center relative overflow-hidden"
        style={{ backgroundColor: theme.darkBgColor }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${theme.primaryColor} 0%, transparent 65%)`,
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: theme.accentColor }}
          >
            {store.name}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-tight">
            Ready to find your new favorite?
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-md mx-auto leading-relaxed">
            {store.tagline || `Explore every piece in the ${store.name} collection.`}
          </p>
          <div className="pt-3">
            <Link
              href={`${basePath}/shop`}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors"
            >
              <span>Explore the Shop</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}



