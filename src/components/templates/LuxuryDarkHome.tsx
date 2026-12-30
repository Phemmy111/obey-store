import Link from 'next/link'
import { ArrowRight, ArrowUpRight, BadgeCheck, MessageCircle, ShieldCheck, Truck } from 'lucide-react'
import { LuxuryDarkHero } from './LuxuryDarkHero'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

function getProductImage(product: any): string | undefined {
  return (
    product?.product_images?.find((x: any) => x.is_primary)?.url ||
    product?.product_images?.[0]?.url
  )
}

export default function LuxuryDarkHome({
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

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* 1. Dramatic Full-Bleed Hero */}
      <LuxuryDarkHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        featuredImg={featuredImg}
        basePath={basePath}
      />

      {/* 2. Dark Hairline 4-Column Trust Bar */}
      <section className="border-y border-white/10" style={{ backgroundColor: theme.surfaceColor }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-5 text-white">
          <div className="flex items-center gap-3">
            <BadgeCheck size={18} className="shrink-0" style={{ color: theme.accentColor }} />
            <div>
              <p className="text-xs font-semibold tracking-wide">Authenticated Craft</p>
              <p className="text-[11px] text-white/50">Verified quality, every piece</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck size={18} className="shrink-0" style={{ color: theme.accentColor }} />
            <div>
              <p className="text-xs font-semibold tracking-wide">Insured Dispatch</p>
              <p className="text-[11px] text-white/50">Fast nationwide delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="shrink-0" style={{ color: theme.accentColor }} />
            <div>
              <p className="text-xs font-semibold tracking-wide">Secure Checkout</p>
              <p className="text-[11px] text-white/50">Protected, seamless ordering</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MessageCircle size={18} className="shrink-0" style={{ color: theme.accentColor }} />
            <div>
              <p className="text-xs font-semibold tracking-wide">Private Concierge</p>
              <p className="text-[11px] text-white/50">Direct support on demand</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Releases Grid (badges + hover Quick Add) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-white/10">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.32em] mb-2"
              style={{ color: theme.accentColor }}
            >
              The Archive
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-white">
              Signature Releases
            </h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-xs uppercase tracking-[0.22em] border-b pb-1 self-start sm:self-auto hover:opacity-75 transition-opacity inline-flex items-center gap-1.5"
            style={{ borderColor: theme.accentColor, color: theme.accentColor }}
          >
            View All <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {products.slice(0, 8).map((product: any, idx: number) => {
            const img = getProductImage(product)
            return (
              <div key={product.id} className="group flex flex-col">
                <div
                  className="relative aspect-[3/4] overflow-hidden border border-white/10 mb-4"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  <Link href={`${basePath}/shop/${product.slug}`} className="block w-full h-full">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={product.name}
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/30">
                        No Image
                      </div>
                    )}
                  </Link>

                  {idx < 2 && (
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-black"
                      style={{ backgroundColor: theme.accentColor }}
                    >
                      {idx === 0 ? 'Signature' : 'Limited'}
                    </span>
                  )}

                  {/* Slide-up Quick Add on desktop hover */}
                  <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <QuickAddButton
                      product={product}
                      label="Add to Collection"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-black bg-white hover:opacity-90 transition-opacity cursor-pointer"
                    />
                  </div>
                </div>

                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="font-display text-base font-normal text-white truncate hover:opacity-75 transition-opacity"
                >
                  {product.name}
                </Link>
                <p className="text-xs tracking-[0.1em] tabular-nums mt-1" style={{ color: theme.accentColor }}>
                  {formatPrice(product.price_kobo)}
                </p>

                <QuickAddButton
                  product={product}
                  label="Add to Collection"
                  className="sm:hidden mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 border border-white/25 text-[10px] uppercase tracking-[0.18em] text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* 4. Asymmetric Bento Category Grid ("Curated Worlds") */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 md:pb-24">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.32em] mb-2"
                style={{ color: theme.accentColor }}
              >
                Collections
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-white">
                Curated Worlds
              </h2>
            </div>
            <Link
              href={`${basePath}/shop`}
              className="text-xs uppercase tracking-[0.2em] border-b pb-1 hover:opacity-75 transition-opacity"
              style={{ borderColor: theme.accentColor, color: theme.accentColor }}
            >
              All Pieces
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categories.slice(0, 4).map((cat, idx) => {
              const hasImage = Boolean(cat.mediaUrl && !cat.isVideo)
              const fallbacks = [
                `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.primaryColor}33 100%)`,
                `linear-gradient(145deg, #111111 0%, ${theme.accentColor}2A 100%)`,
                `linear-gradient(145deg, ${theme.surfaceColor} 0%, #1F2937 100%)`,
                `linear-gradient(145deg, #0E0E0E 0%, ${theme.primaryColor}28 100%)`,
              ]
              return (
                <Link
                  key={cat.slug}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className={`group relative overflow-hidden border border-white/10 hover:border-white/30 flex flex-col justify-between p-7 min-h-[250px] transition-colors duration-300 ${
                    idx === 0 ? 'md:col-span-2 md:min-h-[340px]' : ''
                  }`}
                  style={{
                    background: hasImage ? theme.surfaceColor : fallbacks[idx % fallbacks.length],
                  }}
                >
                  {hasImage ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.mediaUrl}
                        alt={cat.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
                    </>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -bottom-4 right-5 font-display text-[6rem] font-normal leading-none text-white/[0.06]"
                    >
                      0{idx + 1}
                    </span>
                  )}

                  <div className="relative z-10 flex items-center justify-between text-white">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-[0.24em]"
                      style={{ color: theme.accentColor }}
                    >
                      0{idx + 1}
                    </span>
                    <span className="w-8 h-8 border border-white/25 flex items-center justify-center group-hover:bg-white group-hover:text-black group-hover:border-white transition-colors">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>

                  <div className="relative z-10 text-white">
                    <h3 className="font-display text-2xl sm:text-3xl font-normal">{cat.name}</h3>
                    {cat.description && (
                      <p className="text-xs text-white/65 mt-1.5 max-w-md line-clamp-2">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* 5. High-Converting Dark Editorial Spotlight */}
      {spotlight && (
        <section className="border-y border-white/10" style={{ backgroundColor: theme.surfaceColor }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative aspect-[4/5] sm:aspect-square border border-white/10 overflow-hidden bg-black">
              {spotlightImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spotlightImg}
                  alt={spotlight.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-display text-3xl text-white/40">
                  {spotlight.name}
                </div>
              )}
            </div>

            <div className="space-y-6 max-w-lg text-white">
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.32em]"
                style={{ color: theme.accentColor }}
              >
                Collector&apos;s Spotlight
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.08]">
                {spotlight.name}
              </h2>
              <p className="text-sm sm:text-base text-white/65 leading-relaxed line-clamp-3">
                {spotlight.description ||
                  `A defining piece from the ${store.name} archive — crafted for presence and permanence.`}
              </p>

              <div className="space-y-3 pt-2 border-t border-white/10 text-sm text-white/80">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold" style={{ color: theme.accentColor }}>
                    01
                  </span>
                  <span>Inspected and prepared to gallery standard</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold" style={{ color: theme.accentColor }}>
                    02
                  </span>
                  <span>Secure, insured nationwide delivery</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold" style={{ color: theme.accentColor }}>
                    03
                  </span>
                  <span>Dedicated concierge support</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <span className="text-2xl font-normal tabular-nums" style={{ color: theme.accentColor }}>
                  {formatPrice(spotlight.price_kobo)}
                </span>
                <QuickAddButton
                  product={spotlight}
                  label="Add to Collection"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-black bg-white hover:opacity-90 transition-opacity cursor-pointer"
                />
                <Link
                  href={`${basePath}/shop/${spotlight.slug}`}
                  className="text-[11px] uppercase tracking-[0.2em] border-b border-white/40 pb-0.5 text-white/80 hover:text-white transition-colors"
                >
                  Details
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Dramatic Closing Band */}
      <section className="relative px-5 sm:px-8 py-20 md:py-28 text-center overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${theme.primaryColor} 0%, transparent 60%)`,
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.34em]"
            style={{ color: theme.accentColor }}
          >
            {store.name}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-tight">
            Timeless pieces, curated in shadow &amp; light.
          </h2>
          <p className="text-sm text-white/60 max-w-md mx-auto leading-relaxed">
            {store.tagline || `Explore every piece in the ${store.name} archive.`}
          </p>
          <div className="pt-4">
            <Link
              href={`${basePath}/shop`}
              className="inline-flex items-center gap-2.5 px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-black transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.accentColor }}
            >
              <span>Enter the Archive</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

