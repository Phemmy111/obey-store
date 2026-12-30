import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Flame, ShieldCheck, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import { StreetwearHero } from './StreetwearHero'
import { CategoryCardMedia } from './CategoryCardMedia'
import type { TemplateHomeProps } from './types'

export default function StreetwearHome({
  store,
  theme,
  heroSettings,
  sliderConfig,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }} className="pb-24 md:pb-0">
      {/* Bold Full-Width Poster Hero (supports configured slides, media & text fx) */}
      <StreetwearHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        basePath={basePath}
      />

      {/* High-Contrast Streetwear Value Strip */}
      <section
        className="border-b-4 border-black"
        style={{ backgroundColor: theme.primaryColor, color: '#FFFFFF' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] font-black uppercase tracking-[0.2em]">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <Flame size={14} className="shrink-0" style={{ color: theme.accentColor }} />
            <span>LIMITED RUN DROPS</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Truck size={14} className="shrink-0" style={{ color: theme.accentColor }} />
            <span>FAST NATIONWIDE SHIPPING</span>
          </div>
          <div className="flex items-center justify-center sm:justify-end gap-2">
            <ShieldCheck size={14} className="shrink-0" style={{ color: theme.accentColor }} />
            <span>VERIFIED {store.name.toUpperCase()}</span>
          </div>
        </div>
      </section>

      {/* 2-Column Wide Drop Category Banners (designed with or without images) */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-14 md:py-16">
          <div className="flex items-end justify-between mb-6 pb-3 border-b-2 border-black">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] opacity-55 mb-1">
                COLLECTIONS
              </p>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter">
                Shop by Drop
              </h2>
            </div>
            <Link
              href={`${basePath}/shop`}
              className="text-xs font-black uppercase tracking-widest hover:underline inline-flex items-center gap-1"
            >
              ALL DROPS <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.slice(0, 4).map((cat, idx) => {
              const hasImage = Boolean((cat.mediaItems && cat.mediaItems.length > 0) || cat.mediaUrl)
              const fallbackBgs = [
                `linear-gradient(135deg, ${theme.darkBgColor} 0%, ${theme.primaryColor} 140%)`,
                `linear-gradient(135deg, #111111 0%, ${theme.accentColor}99 150%)`,
                `linear-gradient(135deg, ${theme.primaryColor} 0%, ${theme.darkBgColor} 85%)`,
                `linear-gradient(135deg, ${theme.darkBgColor} 0%, #1F2937 65%, ${theme.accentColor}88 150%)`,
              ]
              return (
                <Link
                  key={cat.slug}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className="group relative h-44 sm:h-52 flex flex-col justify-between p-6 border-2 border-black overflow-hidden text-white transition-transform duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000]"
                  style={{
                    background: hasImage ? theme.darkBgColor : fallbackBgs[idx % fallbackBgs.length],
                  }}
                >
                  {hasImage ? (
                    <CategoryCardMedia
                      items={cat.mediaItems}
                      mediaUrl={cat.mediaUrl}
                      isVideo={cat.isVideo}
                      alt={cat.name}
                      overlayClassName="bg-gradient-to-t from-black/80 via-black/40 to-black/20"
                      imgClassName="transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <>
                      {/* Oversized stencil drop number for bold no-image banners */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute -bottom-4 right-3 text-[6.5rem] sm:text-[7.5rem] font-black leading-none tracking-tighter text-white/10 transition-transform duration-300 group-hover:scale-110"
                      >
                        0{idx + 1}
                      </span>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 w-1.5 h-full"
                        style={{
                          backgroundColor: idx % 2 === 0 ? theme.accentColor : theme.primaryColor,
                        }}
                      />
                    </>
                  )}

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="text-[10px] font-black uppercase tracking-[0.22em] px-2.5 py-1 text-black"
                      style={{ backgroundColor: theme.accentColor }}
                    >
                      DROP 0{idx + 1}
                    </span>
                    <span className="w-8 h-8 border-2 border-white/40 flex items-center justify-center group-hover:bg-white group-hover:text-black group-hover:border-white transition-colors">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <span className="text-2xl sm:text-3xl font-black uppercase tracking-tight block leading-none">
                      {cat.name}
                    </span>
                    <span className="block text-[11px] font-bold uppercase tracking-widest mt-2 text-white/75 line-clamp-1">
                      {cat.description || 'EXPLORE THE COLLECTION →'}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Bordered Product Cards with Stamped Full-Width QUICK ADD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-20">
        <div className="flex items-end justify-between mb-7 border-b-2 border-black pb-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] opacity-55 mb-1">
              NEW RELEASES
            </p>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter">
              Latest Heat
            </h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-xs font-black uppercase tracking-widest underline inline-flex items-center gap-1"
          >
            SEE ALL <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div
                key={product.id}
                className="group border-2 border-black flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[5px_5px_0_0_#000]"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="block relative aspect-[4/5] bg-neutral-200 overflow-hidden"
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-black uppercase opacity-30">
                      NO IMAGE
                    </div>
                  )}
                </Link>
                <QuickAddButton
                  product={product}
                  label="QUICK ADD"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-[11px] font-black uppercase tracking-widest text-white border-y-2 border-black hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: theme.primaryColor }}
                />
                <div className="p-3.5">
                  <Link
                    href={`${basePath}/shop/${product.slug}`}
                    className="block text-xs font-black uppercase tracking-tight truncate hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs font-black tabular-nums mt-1" style={{ color: theme.accentColor }}>
                    {formatPrice(product.price_kobo)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* High-Impact Closing Banner */}
      <section
        className="border-t-4 border-black text-white px-5 sm:px-8 py-16 md:py-20 text-center relative overflow-hidden"
        style={{ backgroundColor: theme.darkBgColor }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${theme.primaryColor} 0%, transparent 65%)`,
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto">
          <p
            className="inline-block text-[10px] font-black uppercase tracking-[0.28em] px-3 py-1 mb-4 text-black"
            style={{ backgroundColor: theme.accentColor }}
          >
            {store.name}
          </p>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-none">
            DON&apos;T MISS THE DROP.
          </h2>
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/70 mt-4 max-w-md mx-auto">
            {store.tagline || 'Browse the full catalog before it sells out.'}
          </p>
          <div className="mt-7">
            <Link
              href={`${basePath}/shop`}
              className="inline-flex items-center gap-2.5 px-8 py-4 text-xs font-black uppercase tracking-[0.22em] text-black border-2 border-black hover:bg-white transition-colors"
              style={{ backgroundColor: theme.accentColor }}
            >
              <span>SHOP ALL ITEMS</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

