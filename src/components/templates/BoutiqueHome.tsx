import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

export default function BoutiqueHome({
  store,
  theme,
  heroSettings,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  const headline = (heroSettings.headline || `Welcome to ${store.name}`).replace(/\*/g, '')
  const subtext =
    heroSettings.subtext ||
    store.tagline ||
    'Handpicked favorites made to brighten your everyday.'
  const ctaLabel = heroSettings.ctaLabel || 'Explore Shop'
  const ctaHref = `${basePath}${heroSettings.ctaHref || '/shop'}`

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* Soft Centered Hero Card */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-8">
        <div
          className="rounded-3xl p-8 sm:p-14 text-center shadow-sm border border-black/5"
          style={{ backgroundColor: theme.surfaceColor }}
        >
          <span
            className="inline-block px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] mb-5 text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {heroSettings.eyebrow || store.name}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight whitespace-pre-line mb-4">
            {headline}
          </h1>
          <p className="text-sm sm:text-base opacity-70 max-w-xl mx-auto leading-relaxed mb-8">
            {subtext}
          </p>
          <Link
            href={ctaHref}
            className="inline-block px-8 py-3.5 rounded-full text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: theme.darkBgColor }}
          >
            {ctaLabel}
          </Link>
        </div>
      </section>

      {/* Circular Story-Bubble Categories */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-start justify-start sm:justify-center gap-6 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`${basePath}/shop/category/${cat.slug}`}
              className="flex flex-col items-center gap-2 shrink-0 group"
            >
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 border-2 transition-transform group-hover:scale-105"
                style={{ borderColor: theme.accentColor }}
              >
                <div
                  className="w-full h-full rounded-full overflow-hidden flex items-center justify-center text-white font-display font-bold text-xl"
                  style={{
                    backgroundColor: theme.primaryColor,
                    backgroundImage: cat.mediaUrl ? `url(${cat.mediaUrl})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {!cat.mediaUrl && cat.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="text-xs font-medium text-center max-w-[96px] truncate">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Centered Soft-Rounded Product Cards */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 pb-20">
        <h2 className="font-display text-3xl font-bold text-center mb-10">Our Favorites</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div
                key={product.id}
                className="rounded-3xl p-3 border border-black/5 shadow-sm flex flex-col text-center"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="block aspect-square rounded-2xl overflow-hidden bg-black/5 mb-3"
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                      No Image
                    </div>
                  )}
                </Link>
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="font-display text-sm font-bold truncate px-1"
                >
                  {product.name}
                </Link>
                <p className="text-xs font-semibold mt-1 mb-3" style={{ color: theme.accentColor }}>
                  {formatPrice(product.price_kobo)}
                </p>
                <QuickAddButton
                  product={product}
                  label="Add to Bag"
                  className="mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: theme.primaryColor }}
                />
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
