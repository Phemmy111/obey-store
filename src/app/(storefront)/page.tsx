import Link from 'next/link'
import HeroSlider from '@/components/hero/HeroSlider'
import { Reveal } from '@/components/ui/Reveal'
import { getSliderConfig, getAllSlidersConfig, getProducts } from '@/lib/supabase/storefront'
import { getSiteContactSettings } from '@/lib/site-settings'
import { formatPrice } from '@/lib/utils'
import { ProductCardActions } from '@/components/product/ProductCardActions'
import { getCurrentStorefront } from '@/lib/current-store'
import ObeyStoreLanding from '@/components/platform/ObeyStoreLanding'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const store = await getCurrentStorefront()
  if (!store) {
    return <ObeyStoreLanding />
  }

  const { getHeroSettings, getThemeSettings } = await import('@/lib/site-settings')
  const { getCategories } = await import('@/lib/supabase/storefront')
  const { getCurrentStoreBasePath } = await import('@/lib/current-store')
  const [sliderConfig, allSliders, allProducts, contact, heroSettings, storeCategories, theme, basePath] = await Promise.all([
    getSliderConfig('/'),
    getAllSlidersConfig(),
    getProducts(),
    getSiteContactSettings(store.id),
    getHeroSettings(store.id),
    getCategories(),
    getThemeSettings(store.id),
    getCurrentStoreBasePath(),
  ])
  const whatsapp = store.whatsapp_number || contact.whatsappNumber
  const newArrivals = allProducts.slice(0, 4)

  // Helper to extract media items from a specific slider config
  const getCatMedia = (slug: string) => {
    const customSlider = allSliders.find(
      (s: any) =>
        s.targetPage === `/shop/category/${slug}` || s.targetPage === `home-cat-${slug}`
    )
    if (customSlider && customSlider.media && customSlider.media.length > 0) {
      const items = customSlider.media.map((m: any) => ({
        url: m.url,
        isVideo: Boolean(m.isVideo),
      }))
      return { url: items[0].url, isVideo: items[0].isVideo, mediaItems: items }
    }
    return { url: '', isVideo: false, mediaItems: [] as { url: string; isVideo: boolean }[] }
  }

  const templateCategories = storeCategories.map((cat: any) => {
    const media = getCatMedia(cat.slug)
    return {
      name: cat.name,
      slug: cat.slug,
      description: cat.description || `Explore ${cat.name}`,
      mediaUrl: media.url,
      isVideo: media.isVideo,
      mediaItems: media.mediaItems,
    }
  })

  if (theme.layoutId === 'minimal') {
    const MinimalHome = (await import('@/components/templates/MinimalHome')).default
    return (
      <MinimalHome
        store={store}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        categories={templateCategories}
        products={allProducts}
        contact={contact}
        basePath={basePath}
      />
    )
  }

  if (theme.layoutId === 'streetwear') {
    const StreetwearHome = (await import('@/components/templates/StreetwearHome')).default
    return (
      <StreetwearHome
        store={store}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        categories={templateCategories}
        products={allProducts}
        contact={contact}
        basePath={basePath}
      />
    )
  }

  if (theme.layoutId === 'boutique') {
    const BoutiqueHome = (await import('@/components/templates/BoutiqueHome')).default
    return (
      <BoutiqueHome
        store={store}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        categories={templateCategories}
        products={allProducts}
        contact={contact}
        basePath={basePath}
      />
    )
  }

  if (theme.layoutId === 'luxury-dark') {
    const LuxuryDarkHome = (await import('@/components/templates/LuxuryDarkHome')).default
    return (
      <LuxuryDarkHome
        store={store}
        theme={theme}
        heroSettings={heroSettings}
        sliderConfig={sliderConfig}
        categories={templateCategories}
        products={allProducts}
        contact={contact}
        basePath={basePath}
      />
    )
  }

  const categoryTiles = storeCategories.slice(0, 4).map((cat: any) => ({
    label: cat.name,
    slug: cat.slug,
    sub: cat.description || `Explore ${cat.name}`,
    href: `${basePath}/shop/category/${cat.slug}`,
    ...getCatMedia(cat.slug),
  }))

  return (
    <div style={{ backgroundColor: 'var(--color-store-bg, #FAF8F5)' }}>
      <style>{`
        .cat-pill { padding: 0.5rem 1.25rem; background-color: transparent; border: 1px solid rgba(26,31,38,0.2); color: var(--color-store-dark, #1A1F26); font-size: 0.75rem; font-weight: 600; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.08em; transition: border-color 0.2s, color 0.2s; }
        .cat-pill:hover { border-color: var(--color-store-primary, #E85D75); color: var(--color-store-primary, #E85D75); }
        .cat-tile { background: #E5E0D8; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; aspect-ratio: 3/4; padding: 1.5rem; transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s; border: 1px solid rgba(212,175,55,0.15); border-radius: 4px; }
        .cat-tile:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -10px rgba(26,31,38,0.15); }
        .cat-tile::after { content: ''; position: absolute; bottom: 0; left: 0; height: 3px; width: 0; background-color: var(--color-store-primary, #E85D75); transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1); z-index: 2; }
        .cat-tile:hover::after { width: 100%; }
        .cat-tile-overlay { position: absolute; inset: 0; opacity: 0; transition: opacity 0.4s; background: linear-gradient(to top, rgba(232,93,117,0.12), transparent); z-index: 1; }
        .cat-tile:hover .cat-tile-overlay { opacity: 1; }
        .shop-all-link { color: var(--color-store-primary, #E85D75); border-bottom: 1px solid var(--color-store-primary, #E85D75); transition: opacity 0.2s; }
        .shop-all-link:hover { opacity: 0.75; }
        .arrival-card { transition: transform 0.4s; cursor: pointer; }
        .arrival-card:hover { transform: translateY(-4px); }
        
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-container {
          overflow: hidden;
          white-space: nowrap;
          width: 100%;
        }
        .marquee-content {
          display: inline-flex;
          animation: marquee 35s linear infinite;
        }
        .marquee-content:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* ── HERO SLIDER ─────────────────────────────────────────────────── */}
      <HeroSlider sliderConfig={sliderConfig} store={store} heroSettings={heroSettings} basePath={basePath} />

      {/* ── TRUST STRIP ──────────────────────────────────────────────────── */}
      <section style={{ backgroundColor: 'var(--color-store-surface, #F5F4F0)', borderTop: '1px solid rgba(13,13,13,0.06)', borderBottom: '1px solid rgba(13,13,13,0.06)', padding: '1.25rem 0' }}>
        <div className="marquee-container" style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7A7069', fontWeight: 600 }}>
          <div className="marquee-content">
            {/* We duplicate the array 4 times so the scrolling is perfectly endless and seamless */}
            {[...Array(4)].flatMap((_, arrayIndex) => (
              ['Secure Paystack Checkout', 'Delivery Across All 36 States', 'Premium Quality Pieces', 'WhatsApp Customer Support', 'Authentic Products Guaranteed', 'Handcrafted Elegance', '100% Secure Checkout', 'Fast Nationwide Shipping'].map((item, i) => (
                <span key={`${arrayIndex}-${i}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0 2.5rem' }}>
                  <span style={{ display: 'inline-block', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--color-store-accent, #B8882C)', flexShrink: 0 }} />
                  {item}
                </span>
              ))
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOP BY CATEGORY ─────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
        <Reveal>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <p style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.22em', color: 'var(--color-store-accent, #B8882C)', marginBottom: '0.75rem' }}>Explore</p>
              <h2 className="font-display font-bold" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', color: 'var(--color-store-text, #0D0D0D)', lineHeight: 1.15 }}>Shop by Category</h2>
            </div>
            <Link href={`${basePath}/shop`} className="shop-all-link hidden md:inline-flex" style={{ fontSize: '0.85rem', fontWeight: 600, paddingBottom: '2px' }}>View All →</Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categoryTiles.map((cat, i) => (
            <Reveal key={cat.label} delay={i * 0.1}>
              <Link
                href={cat.href}
                className="cat-tile"
                style={
                  !cat.isVideo && cat.url
                    ? { backgroundImage: `url(${cat.url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                    : !cat.isVideo
                    ? { background: `linear-gradient(145deg, var(--color-store-dark, #1A1F26) 0%, var(--color-store-primary, #2D1A22) 100%)` }
                    : {}
                }
              >
                {cat.isVideo && (
                  <video src={cat.url} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" style={{ zIndex: 0 }} />
                )}
                <div className="cat-tile-overlay" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }} />
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <h3 className="font-display font-bold" style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: '#FFFFFF', lineHeight: 1.2 }}>{cat.label}</h3>
                  <p style={{ fontSize: '0.72rem', marginTop: '0.3rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{cat.sub}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── BRAND STATEMENT ──────────────────────────────────────────────── */}
      {/* Changed to uniform ash with dark text and gold accents */}
      <section style={{ backgroundColor: 'var(--color-store-surface, #F5F4F0)', position: 'relative', overflow: 'hidden', padding: '4rem 1.25rem', borderTop: '1px solid rgba(13,13,13,0.06)' }}>
        <div className="absolute inset-0" style={{ opacity: 0.05, backgroundImage: 'repeating-linear-gradient(45deg, var(--color-store-accent, #B8882C) 0px, var(--color-store-accent, #B8882C) 1px, transparent 1px, transparent 80px)' }} />
        <Reveal>
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <div style={{ width: '48px', height: '2px', backgroundColor: 'var(--color-store-accent, #B8882C)', margin: '0 auto 1.5rem' }} />
            <blockquote className="font-display italic" style={{ fontSize: 'clamp(1.6rem, 4vw, 3rem)', color: 'var(--color-store-text, #0D0D0D)', lineHeight: 1.3, letterSpacing: '-0.01em' }}>
              &ldquo;Every piece tells a story.<br />
              <span style={{ color: 'var(--color-store-accent, #B8882C)' }}>What will yours say?</span>&rdquo;
            </blockquote>
            <div style={{ width: '48px', height: '2px', backgroundColor: 'var(--color-store-accent, #B8882C)', margin: '1.5rem auto 0' }} />
          </div>
        </Reveal>
      </section>

      {/* ── NEW ARRIVALS ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16" style={{ borderTop: '1px solid rgba(13,13,13,0.06)' }}>
        <Reveal>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <p style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.22em', color: 'var(--color-store-accent, #B8882C)', marginBottom: '0.75rem' }}>Just In</p>
              <h2 className="font-display font-bold" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', color: 'var(--color-store-text, #0D0D0D)', lineHeight: 1.15 }}>New Arrivals</h2>
            </div>
          </div>
        </Reveal>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((product: any, i: number) => (
            <Reveal key={product.id} delay={i * 0.1}>
              <Link 
                href={`${basePath}/shop/${product.slug}`}
                style={{ display: 'block' }}
                className="group arrival-card"
              >
                <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', backgroundColor: '#E8E5DF', overflow: 'hidden', borderRadius: '4px', border: '1px solid rgba(13,13,13,0.05)' }}>
                  <ProductCardActions product={product} />
                  {(() => {
                    const img = product.product_images?.find((x: any) => x.is_primary) || product.product_images?.[0]
                    return img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.url}
                        alt={product.name}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                        className="group-hover:scale-105"
                      />
                    ) : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(13,13,13,0.2)', fontSize: '0.8rem' }}>
                        No Image
                      </div>
                    )
                  })()}
                </div>
                <div style={{ marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-store-accent, #B8882C)', marginBottom: '0.25rem' }}>
                    {product.categories?.name}
                  </p>
                  <h3 className="font-display font-bold" style={{ fontSize: '1.1rem', color: 'var(--color-store-text, #0D0D0D)', marginBottom: '0.25rem' }}>
                    {product.name}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#7A7069', fontWeight: 500 }}>
                    {formatPrice(product.price_kobo)}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        
      </section>

      {/* ─── INSTAGRAM & TIKTOK LOOKBOOK ──────────────────────────────── */}
      <section style={{ backgroundColor: 'var(--color-store-dark, #1A1F26)', color: '#FFFFFF', padding: '72px 24px' }}>
        <div className="max-w-7xl mx-auto text-center">
          <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--color-store-accent, #D4AF37)', marginBottom: '0.75rem' }}>
            {contact.instagramHandle} · {contact.tiktokHandle}
          </p>
          <h2 className="font-display font-bold" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', color: '#FFFFFF', marginBottom: '0.75rem' }}>
            As Seen on Instagram &amp; TikTok
          </h2>
          <p className="max-w-xl mx-auto text-sm mb-10" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Styled by our community across Nigeria — chic, unique, and everything in between.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn-primary"
            >
              <span>Follow on Instagram</span>
            </a>
            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn-outline"
            >
              <span>Watch on TikTok</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
