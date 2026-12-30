import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { QuickAddButton } from './QuickAddButton'
import { BoutiqueHero } from './BoutiqueHero'
import type { TemplateHomeProps } from './types'

const ROMAN = ['I', 'II', 'III', 'IV']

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
  const featuredImg = getProductImage(products[0])

  return (
    <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }}>
      {/* Classic Editorial Split Hero */}
      <BoutiqueHero
        storeName={store.name}
        tagline={store.tagline}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        featuredImg={featuredImg}
        basePath={basePath}
      />

      {/* Understated Hairline Promise Strip */}
      <section className="border-b border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 text-center">
          <div className="sm:border-r sm:border-black/10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] opacity-80">
              Thoughtfully Curated
            </p>
            <p className="text-xs opacity-55 mt-1">Selected for lasting quality</p>
          </div>
          <div className="sm:border-r sm:border-black/10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] opacity-80">
              Signature Presentation
            </p>
            <p className="text-xs opacity-55 mt-1">Packed with care on every order</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] opacity-80">
              Nationwide Delivery
            </p>
            <p className="text-xs opacity-55 mt-1">Reliable dispatch to your door</p>
          </div>
        </div>
      </section>

      {/* Classic Collections Grid (double-hairline frames + Roman numerals) */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 sm:px-10 py-16 md:py-24">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] opacity-50 mb-3">
              Departments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
              Shop by Collection
            </h2>
            <div className="w-10 h-px bg-black/25 mx-auto mt-5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.slice(0, 4).map((cat, idx) => {
              const hasImage = Boolean(cat.mediaUrl && !cat.isVideo)
              return (
                <Link
                  key={cat.slug}
                  href={`${basePath}/shop/category/${cat.slug}`}
                  className="group relative aspect-[4/5] border border-black/15 p-2 transition-colors duration-300 hover:border-black/45"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  <div className="relative w-full h-full overflow-hidden flex flex-col items-center justify-center text-center p-6">
                    {hasImage ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cat.mediaUrl}
                          alt={cat.name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                      </>
                    ) : (
                      <>
                        <div
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(170deg, ${theme.surfaceColor} 0%, ${
                              idx % 2 === 0 ? theme.accentColor : theme.primaryColor
                            }12 100%)`,
                          }}
                        />
                        <div className="absolute inset-3 border border-black/10 pointer-events-none" />
                      </>
                    )}

                    <div className={`relative z-10 flex flex-col items-center ${hasImage ? 'text-white' : ''}`}>
                      <span className="font-display italic text-2xl opacity-55 mb-3">
                        {ROMAN[idx % ROMAN.length]}
                      </span>
                      <p className="font-display text-xl sm:text-2xl font-normal tracking-tight">
                        {cat.name}
                      </p>
                      <div
                        className={`w-6 h-px my-4 ${hasImage ? 'bg-white/60' : 'bg-black/25'}`}
                      />
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.26em] border-b pb-0.5 transition-opacity group-hover:opacity-70 ${
                          hasImage ? 'border-white/70' : 'border-black/40'
                        }`}
                      >
                        Discover
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Gallery-Style Product Grid ("The Edit") */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 pb-20 md:pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-black/10">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] opacity-50 mb-2">
              Selected Pieces
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
              The Edit
            </h2>
          </div>
          <Link
            href={`${basePath}/shop`}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] border-b border-black/40 pb-1 self-start sm:self-auto hover:opacity-65 transition-opacity inline-flex items-center gap-2"
          >
            View All <ArrowRight size={13} strokeWidth={1.5} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-12">
          {products.slice(0, 8).map((product: any) => {
            const img = getProductImage(product)
            return (
              <div key={product.id} className="group flex flex-col">
                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="block aspect-[4/5] overflow-hidden border border-black/10 mb-4"
                  style={{ backgroundColor: theme.surfaceColor }}
                >
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] uppercase tracking-[0.2em] opacity-30">
                      No Image
                    </div>
                  )}
                </Link>

                <Link
                  href={`${basePath}/shop/${product.slug}`}
                  className="font-display text-base font-normal leading-snug truncate hover:opacity-70 transition-opacity"
                >
                  {product.name}
                </Link>
                <p className="text-xs tracking-[0.06em] tabular-nums opacity-65 mt-1 mb-4">
                  {formatPrice(product.price_kobo)}
                </p>

                <QuickAddButton
                  product={product}
                  label="Add to Bag"
                  className="mt-auto w-full inline-flex items-center justify-center gap-2 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] border border-black/25 hover:bg-black hover:text-white hover:border-black transition-colors cursor-pointer"
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* Classic Closing Statement */}
      <section className="border-t border-black/10" style={{ backgroundColor: theme.surfaceColor }}>
        <div className="max-w-3xl mx-auto px-6 sm:px-10 py-20 md:py-24 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] opacity-50 mb-4">
            {store.name}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl italic font-normal leading-snug">
            &ldquo;Quality endures long after trends fade.&rdquo;
          </h2>
          <div className="w-10 h-px bg-black/25 mx-auto my-6" />
          <p className="text-sm opacity-60 max-w-md mx-auto leading-relaxed">
            {store.tagline || `Explore the complete ${store.name} catalogue.`}
          </p>
          <div className="mt-8">
            <Link
              href={`${basePath}/shop`}
              className="inline-flex items-center gap-3 px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white transition-opacity hover:opacity-85"
              style={{ backgroundColor: theme.darkBgColor }}
            >
              <span>Browse Catalogue</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}


