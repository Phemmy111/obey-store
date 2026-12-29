import Link from 'next/link'
import HeroSlider from '@/components/hero/HeroSlider'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

export default function LuxuryDarkHome({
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
      {/* Dramatic Full-Bleed Hero */}
      <HeroSlider sliderConfig={sliderConfig} store={store} heroSettings={heroSettings} />

      {/* Asymmetric Bento Category Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] mb-2" style={{ color: theme.accentColor }}>
              Collections
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Curated Worlds</h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-xs uppercase tracking-[0.2em] border-b pb-1"
            style={{ borderColor: theme.accentColor, color: theme.accentColor }}
          >
            All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.slice(0, 4).map((cat, idx) => (
            <Link
              key={cat.slug}
              href={`${basePath}/shop/category/${cat.slug}`}
              className={`group relative overflow-hidden border border-white/10 flex items-end p-7 min-h-[240px] ${
                idx === 0 ? 'md:col-span-2 md:min-h-[320px]' : ''
              }`}
              style={{
                backgroundColor: theme.surfaceColor,
                backgroundImage: cat.mediaUrl ? `url(${cat.mediaUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="relative z-10 text-white">
                <h3 className="font-display text-2xl sm:text-3xl font-bold">{cat.name}</h3>
                {cat.description && (
                  <p className="text-xs text-white/65 mt-1 max-w-md line-clamp-2">{cat.description}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Hairline-Bordered Dark Gallery Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        <div className="mb-10 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] mb-2" style={{ color: theme.accentColor }}>
            The Archive
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">New Releases</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div
                key={product.id}
                className="group border border-white/10 flex flex-col"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <Link href={`${basePath}/shop/${product.slug}`} className="block relative aspect-[3/4] overflow-hidden bg-black">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-white/30">
                      No Image
                    </div>
                  )}
                </Link>
                <div className="p-4 flex flex-col flex-1 text-white">
                  <Link href={`${basePath}/shop/${product.slug}`} className="font-display text-base font-bold truncate">
                    {product.name}
                  </Link>
                  <p className="text-xs tracking-wider mt-1 mb-4" style={{ color: theme.accentColor }}>
                    {formatPrice(product.price_kobo)}
                  </p>
                  <QuickAddButton
                    product={product}
                    label="Add to Collection"
                    className="mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2 border border-white/25 text-[11px] uppercase tracking-[0.18em] text-white hover:bg-white hover:text-black transition-colors"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
