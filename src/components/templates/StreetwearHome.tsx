import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

export default function StreetwearHome({
  store,
  theme,
  heroSettings,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  const headline = (heroSettings.headline || `${store.name}\nDROP 01`).replace(/\*/g, '')
  const subtext = heroSettings.subtext || store.tagline || 'LIMITED RUN. BUILT TO STAND OUT.'
  const ctaLabel = heroSettings.ctaLabel || 'SHOP THE DROP'
  const ctaHref = `${basePath}${heroSettings.ctaHref || '/shop'}`

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }} className="pb-20 md:pb-0">
      {/* Bold Full-Width Poster Hero */}
      <section
        className="text-white px-5 sm:px-8 py-20 md:py-28 relative overflow-hidden border-b-4 border-black"
        style={{ backgroundColor: theme.darkBgColor }}
      >
        <div className="max-w-7xl mx-auto">
          <p
            className="inline-block text-[11px] font-black uppercase tracking-[0.25em] px-3 py-1 mb-6 text-black"
            style={{ backgroundColor: theme.accentColor }}
          >
            {heroSettings.eyebrow || `OFFICIAL ${store.name}`}
          </p>
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.95] whitespace-pre-line mb-6">
            {headline}
          </h1>
          <p className="text-sm sm:text-base font-bold uppercase tracking-wider text-white/75 max-w-lg mb-8">
            {subtext}
          </p>
          <Link
            href={ctaHref}
            className="inline-block px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white border-2 border-white hover:bg-white hover:text-black transition-colors"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {ctaLabel} →
          </Link>
        </div>
      </section>

      {/* 2-Column Wide Drop Category Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <h2 className="text-2xl font-black uppercase tracking-tighter mb-6">Shop by Drop</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.slug}
              href={`${basePath}/shop/category/${cat.slug}`}
              className="group relative h-36 sm:h-44 flex items-end p-6 border-2 border-black overflow-hidden text-white"
              style={{
                backgroundColor: theme.darkBgColor,
                backgroundImage: cat.mediaUrl ? `url(${cat.mediaUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-black/50 group-hover:bg-black/35 transition-colors" />
              <div className="relative z-10">
                <span className="text-2xl sm:text-3xl font-black uppercase tracking-tight">{cat.name}</span>
                <span
                  className="block text-[10px] font-black uppercase tracking-widest mt-1"
                  style={{ color: theme.accentColor }}
                >
                  EXPLORE NOW →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bordered Product Cards with Stamped Full-Width QUICK ADD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-20">
        <div className="flex items-center justify-between mb-6 border-b-2 border-black pb-3">
          <h2 className="text-2xl font-black uppercase tracking-tighter">Latest Heat</h2>
          <Link href={`${basePath}/shop`} className="text-xs font-black uppercase tracking-widest underline">
            See All
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div
                key={product.id}
                className="border-2 border-black flex flex-col overflow-hidden"
                style={{ backgroundColor: theme.surfaceColor }}
              >
                <Link href={`${basePath}/shop/${product.slug}`} className="block relative aspect-[4/5] bg-neutral-200 overflow-hidden">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold uppercase opacity-30">
                      No Image
                    </div>
                  )}
                </Link>
                <QuickAddButton
                  product={product}
                  label="QUICK ADD"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-[11px] font-black uppercase tracking-widest text-white border-y-2 border-black hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: theme.primaryColor }}
                />
                <div className="p-3">
                  <Link
                    href={`${basePath}/shop/${product.slug}`}
                    className="block text-xs font-black uppercase truncate"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs font-bold mt-1" style={{ color: theme.accentColor }}>
                    {formatPrice(product.price_kobo)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
