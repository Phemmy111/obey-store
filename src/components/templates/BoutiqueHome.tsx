import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Gift, Heart, Truck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import { BoutiqueHero } from './BoutiqueHero'
import type { TemplateHomeProps } from './types'

export default function BoutiqueHome({
  store,
  theme,
  heroSettings,
  sliderConfig,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* Soft Centered Hero Card (supports configured slides, media & text fx) */}
      <BoutiqueHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        basePath={basePath}
      />

      {/* Gentle Value Strip */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-4">
        <div
          className="rounded-2xl border border-black/5 px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left shadow-sm"
          style={{ backgroundColor: theme.surfaceColor }}
        >
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Heart size={15} />
            </span>
            <div>
              <p className="text-xs font-semibold">Curated with Care</p>
              <p className="text-[11px] opacity-55">Handpicked for everyday joy</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
              style={{ backgroundColor: theme.accentColor }}
            >
              <Gift size={15} />
            </span>
            <div>
              <p className="text-xs font-semibold">Gift-Ready Quality</p>
              <p className="text-[11px] opacity-55">Thoughtful presentation every time</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
              style={{ backgroundColor: theme.darkBgColor }}
            >
              <Truck size={15} />
            </span>
            <div>
              <p className="text-xs font-semibold">Friendly Delivery</p>
              <p className="text-[11px] opacity-55">Fast, reliable nationwide shipping</p>
            </div>
          </div>
        </div>
      </section>

      {/* Circular Story-Bubble Categories */}
      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-6">
          <div className="text-center mb-7">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-1.5"
              style={{ color: theme.primaryColor }}
            >
              Browse Collections
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Shop by Category
            </h2>
          </div>

          <div className="flex items-start justify-start sm:justify-center gap-6 overflow-x-auto pb-3">
            {categories.map((cat, idx) => (
              <Link
                key={cat.slug}
                href={`${basePath}/shop/category/${cat.slug}`}
                className="flex flex-col items-center gap-2.5 shrink-0 group"
              >
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border-2 transition-transform duration-300 group-hover:scale-105 shadow-sm"
                  style={{ borderColor: idx % 2 === 0 ? theme.accentColor : theme.primaryColor }}
                >
                  <div
                    className="w-full h-full rounded-full overflow-hidden flex items-center justify-center text-white font-display font-bold text-xl"
                    style={{
                      background: cat.mediaUrl
                        ? theme.primaryColor
                        : `linear-gradient(145deg, ${theme.primaryColor} 0%, ${theme.accentColor} 100%)`,
                      backgroundImage: cat.mediaUrl ? `url(${cat.mediaUrl})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {!cat.mediaUrl && cat.name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <span className="text-xs font-semibold text-center max-w-[96px] truncate group-hover:underline">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>

          {/* Soft Boutique Category Cards (looks lush even without category images) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {categories.slice(0, 4).map((cat, idx) => {
              const hasImage = Boolean(cat.mediaUrl && !cat.isVideo)
              const softBgs = [
                `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.primaryColor}1A 100%)`,
                `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.accentColor}1E 100%)`,
                `linear-gradient(145deg, ${theme.primaryColor}12 0%, ${theme.surfaceColor} 65%, ${theme.accentColor}18 100%)`,
                `linear-gradient(145deg, ${theme.accentColor}16 0%, ${theme.surfaceColor} 60%, ${theme.primaryColor}16 100%)`,
              ]
              return (
                <Link
                  key={`card-${cat.slug}`}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className="group relative rounded-3xl p-5 min-h-[152px] border border-black/5 shadow-sm overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  style={{
                    background: hasImage ? theme.surfaceColor : softBgs[idx % softBgs.length],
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
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
                    </>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-8 -right-8 w-28 h-28 rounded-full blur-2xl opacity-35"
                      style={{
                        backgroundColor: idx % 2 === 0 ? theme.primaryColor : theme.accentColor,
                      }}
                    />
                  )}

                  <div className={`relative z-10 flex items-center justify-between ${hasImage ? 'text-white' : ''}`}>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full ${
                        hasImage ? 'bg-white/20 backdrop-blur-sm text-white' : 'bg-white/80 opacity-75'
                      }`}
                    >
                      Collection 0{idx + 1}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        hasImage ? 'bg-white/20 text-white' : 'bg-white shadow-sm'
                      }`}
                    >
                      <ArrowUpRight size={13} />
                    </span>
                  </div>

                  <div className={`relative z-10 mt-6 ${hasImage ? 'text-white' : ''}`}>
                    <p className="font-display text-lg font-bold leading-snug">{cat.name}</p>
                    <p className={`text-xs mt-0.5 line-clamp-1 ${hasImage ? 'text-white/80' : 'opacity-60'}`}>
                      {cat.description || `Explore ${cat.name}`}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Centered Soft-Rounded Product Cards */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 pb-20">
        <div className="text-center mb-10">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-1.5"
            style={{ color: theme.accentColor }}
          >
            Handpicked
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Our Favorites
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div
                key={product.id}
                className="group rounded-3xl p-3 border border-black/5 shadow-sm flex flex-col text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="block aspect-square rounded-2xl overflow-hidden bg-black/5 mb-3.5"
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                      No Image
                    </div>
                  )}
                </Link>
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="font-display text-sm font-bold truncate px-1 hover:underline"
                >
                  {product.name}
                </Link>
                <p className="text-xs font-semibold tabular-nums mt-1 mb-3.5" style={{ color: theme.accentColor }}>
                  {formatPrice(product.price_kobo)}
                </p>
                <QuickAddButton
                  product={product}
                  label="Add to Bag"
                  className="mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: theme.primaryColor }}
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* Warm Closing Invitation */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-20">
        <div
          className="rounded-[2rem] border border-black/5 shadow-sm p-10 sm:p-14 text-center relative overflow-hidden"
          style={{
            background: `linear-gradient(145deg, ${theme.surfaceColor} 0%, ${theme.accentColor}16 100%)`,
          }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-2"
            style={{ color: theme.primaryColor }}
          >
            {store.name}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
            Find something you&apos;ll love.
          </h2>
          <p className="text-sm opacity-65 max-w-md mx-auto mt-3 leading-relaxed">
            {store.tagline || `Explore the complete ${store.name} collection.`}
          </p>
          <div className="mt-7">
            <Link
              href={`${basePath}/shop`}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: theme.darkBgColor }}
            >
              <span>Shop All Favorites</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

