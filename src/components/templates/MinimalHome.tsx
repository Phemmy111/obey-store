import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import type { TemplateHomeProps } from './types'

export default function MinimalHome({
  store,
  theme,
  heroSettings,
  categories,
  products,
  basePath,
}: TemplateHomeProps) {
  const headline = (heroSettings.headline || `Modern essentials by ${store.name}`).replace(/\*/g, '')
  const subtext =
    heroSettings.subtext ||
    store.tagline ||
    `Clean, thoughtfully curated products from ${store.name}.`
  const ctaLabel = heroSettings.ctaLabel || 'Browse Catalog'
  const ctaHref = `${basePath}${heroSettings.ctaHref || '/shop'}`
  const featured = products[0]
  const featuredImg =
    featured?.product_images?.find((x: any) => x.is_primary)?.url ||
    featured?.product_images?.[0]?.url

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* Split 2-column Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <span
            className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] px-3 py-1 rounded-full border"
            style={{ borderColor: theme.accentColor, color: theme.accentColor }}
          >
            {heroSettings.eyebrow || store.name}
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] whitespace-pre-line">
            {headline}
          </h1>
          <p className="text-base opacity-70 max-w-md leading-relaxed">{subtext}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {ctaLabel} <ArrowRight size={16} />
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex items-center px-6 py-3 rounded-full text-sm font-semibold border border-black/15 hover:bg-black/5 transition-colors"
            >
              Saved Items
            </Link>
          </div>
        </div>

        <div
          className="relative aspect-[4/3] md:aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 flex items-center justify-center"
          style={{ backgroundColor: theme.surfaceColor }}
        >
          {featuredImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={featuredImg} alt={featured.name} className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-8 opacity-40">
              <p className="text-3xl font-bold tracking-tight">{store.name}</p>
              <p className="text-xs uppercase tracking-widest mt-2">Curated Storefront</p>
            </div>
          )}
        </div>
      </section>

      {/* Horizontal Category Pill Strip */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Link
            href={`${basePath}/shop`}
            className="shrink-0 px-4 py-2 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: theme.textColor }}
          >
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`${basePath}/shop/category/${cat.slug}`}
              className="shrink-0 px-4 py-2 rounded-full text-xs font-medium border border-black/15 hover:border-black/40 transition-colors"
              style={{ backgroundColor: theme.surfaceColor }}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Product Grid with Always-Visible Add to Cart below price */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 pb-20">
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Latest Arrivals</h2>
          <Link href={`${basePath}/shop`} className="text-sm font-medium underline underline-offset-4">
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {products.slice(0, 8).map((product: any) => {
            const img =
              product.product_images?.find((x: any) => x.is_primary)?.url ||
              product.product_images?.[0]?.url
            return (
              <div key={product.id} className="group flex flex-col">
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="block aspect-square rounded-xl overflow-hidden border border-black/10 mb-3"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs opacity-30">
                      No Image
                    </div>
                  )}
                </Link>
                <div className="flex-1 flex flex-col">
                  <Link
                    href={`${basePath}/shop/${product.slug}`}
                    className="text-sm font-semibold truncate hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm opacity-70 mt-0.5">{formatPrice(product.price_kobo)}</p>
                  <QuickAddButton
                    product={product}
                    label="+ Add to Cart"
                    className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border border-black/15 hover:bg-black hover:text-white transition-colors"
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
