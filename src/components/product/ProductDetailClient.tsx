'use client'

import { useState, useEffect } from 'react'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, ShoppingBag, Play, Heart } from 'lucide-react'
import { toggleWishlist } from '@/app/actions/wishlist'

export default function ProductDetailClient({ product, relatedProducts, basePath = '', whatsappNumber = '' }: { product: any, relatedProducts: any[], basePath?: string, whatsappNumber?: string }) {
  const { addItem } = useCartStore()
  const router = useRouter()
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<{name: string, hex: string} | null>(null)
  const [addedToCart, setAddedToCart] = useState(false)
  const [activeMediaIdx, setActiveMediaIdx] = useState(0)
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)

  useEffect(() => {
    fetch(`/api/wishlist/check?productId=${product.id}`)
      .then(r => r.json())
      .then(d => setWishlisted(Boolean(d.wishlisted)))
      .catch(() => {})
  }, [product.id])

  const handleWishlist = async () => {
    if (wishlistLoading) return
    setWishlistLoading(true)
    setWishlisted(prev => !prev)
    const result = await toggleWishlist(product.id)
    if (!result.success) {
      setWishlisted(prev => !prev)
      router.push('/sign-in')
    }
    setWishlistLoading(false)
  }

  const images: any[] = product.product_images
    ? [...product.product_images].sort((a: any, b: any) => {
        if (a.is_primary) return -1
        if (b.is_primary) return 1
        return (a.display_order || 0) - (b.display_order || 0)
      })
    : []

  const refMedia: any[] = product.reference_media || []
  const sizes: string[] = product.sizes || []
  const colors: {name: string, hex: string}[] = product.colors || []

  // All displayable media: product images first, then reference media
  const allMedia = [
    ...images.map((img: any) => ({ url: img.url, isVideo: false })),
    ...refMedia
  ]

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) {
      alert('Please select a size first')
      return
    }
    if (colors.length > 0 && !selectedColor) {
      alert('Please select a colour first')
      return
    }
    addItem({
      productId: product.id,
      name: product.name,
      priceKobo: product.price_kobo,
      quantity: 1,
      image: images[0]?.url,
      size: selectedSize || undefined,
      color: selectedColor?.name || undefined
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2500)
  }

  const whatsapp = whatsappNumber || (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, '')
  const waMsg = encodeURIComponent('Hi! I am interested in: ' + product.name + (selectedSize ? ' (Size: ' + selectedSize + ')' : '') + (selectedColor ? ' (Colour: ' + selectedColor.name + ')' : '') + '\n\nLink: ' + (typeof window !== 'undefined' ? window.location.href : ''))

  return (
    <div className="pb-24">
      {/* ── MAIN PRODUCT SECTION ────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8" style={{ paddingTop: '120px', paddingBottom: '80px' }}>

        {/* Breadcrumb */}
        <nav style={{ fontSize: '0.72rem', fontWeight: 500, letterSpacing: '0.06em', color: '#7A7069', marginBottom: '3rem', textTransform: 'uppercase' }}>
          <Link href={basePath || '/'} style={{ transition: 'color 0.2s' }} className="hover:text-[#0D0D0D]">Home</Link>
          <span style={{ margin: '0 0.6rem', color: '#C4BCB4' }}>/</span>
          <Link href={`${basePath}/shop`} style={{ transition: 'color 0.2s' }} className="hover:text-[#0D0D0D]">Shop</Link>
          {product.categories && (
            <>
              <span style={{ margin: '0 0.6rem', color: '#C4BCB4' }}>/</span>
              <Link href={`${basePath}/shop/category/${product.categories.slug}`} style={{ transition: 'color 0.2s' }} className="hover:text-[#0D0D0D]">
                {product.categories.name}
              </Link>
            </>
          )}
          <span style={{ margin: '0 0.6rem', color: '#C4BCB4' }}>/</span>
          <span style={{ color: '#0D0D0D' }}>{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">

          {/* ── LEFT: Media Gallery ─────────────────────────────── */}
          <div>
            {/* Main media display */}
            <div
              className="relative overflow-hidden rounded-sm flex items-center justify-center"
              style={{ backgroundColor: '#E8E5DF', minHeight: '320px', maxHeight: '80vh', width: '100%' }}
            >
              {allMedia.length > 0 ? (
                allMedia[activeMediaIdx]?.isVideo ? (
                  <video
                    key={activeMediaIdx}
                    src={allMedia[activeMediaIdx].url}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-auto max-h-[80vh] object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={activeMediaIdx}
                    src={allMedia[activeMediaIdx].url}
                    alt={product.name}
                    className="w-full h-auto max-h-[80vh] object-contain"
                    style={{ transition: 'opacity 0.3s' }}
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center py-24" style={{ color: 'rgba(13,13,13,0.25)' }}>
                  No image
                </div>
              )}

              {/* Nav arrows */}
              {allMedia.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveMediaIdx((activeMediaIdx - 1 + allMedia.length) % allMedia.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                    style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#0D0D0D' }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setActiveMediaIdx((activeMediaIdx + 1) % allMedia.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                    style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#0D0D0D' }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}

              {/* Counter */}
              {allMedia.length > 1 && (
                <div className="absolute bottom-4 right-4 text-xs font-mono" style={{ color: 'rgba(255,255,255,0.9)', backgroundColor: 'rgba(0,0,0,0.4)', padding: '2px 8px', borderRadius: '20px' }}>
                  {activeMediaIdx + 1} / {allMedia.length}
                </div>
              )}
            </div>

            {/* Thumbnail strip */}
            {allMedia.length > 1 && (
              <div className="flex gap-2 mt-3 flex-wrap">
                {allMedia.map((m: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveMediaIdx(i)}
                    className="relative overflow-hidden rounded flex-shrink-0"
                    style={{
                      width: '64px', height: '80px',
                      backgroundColor: '#E8E5DF',
                      border: i === activeMediaIdx ? '2px solid #B8882C' : '2px solid transparent',
                      transition: 'border-color 0.2s'
                    }}
                  >
                    {m.isVideo ? (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
                        <Play size={16} style={{ color: '#B8882C' }} />
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: Product Details ───────────────────────────── */}
          <div style={{ paddingTop: '0.5rem' }}>

            {/* Category tag */}
            <p style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.28em', color: '#B8882C', marginBottom: '1rem' }}>
              {product.categories?.name}
            </p>

            {/* Name */}
            <h1 className="font-display font-bold" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', color: '#0D0D0D', lineHeight: 1.1, marginBottom: '1.25rem' }}>
              {product.name}
            </h1>

            {/* Pricing */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0D0D0D', fontFamily: 'monospace' }}>
                {formatPrice(product.price_kobo)}
              </span>
              {product.compare_at_price_kobo && product.compare_at_price_kobo > product.price_kobo && (
                <span style={{ fontSize: '1rem', color: '#A19D98', textDecoration: 'line-through', fontFamily: 'monospace' }}>
                  {formatPrice(product.compare_at_price_kobo)}
                </span>
              )}
              {product.compare_at_price_kobo && product.compare_at_price_kobo > product.price_kobo && (
                <span style={{ fontSize: '0.7rem', fontWeight: 700, backgroundColor: '#B8882C', color: '#fff', padding: '2px 8px', borderRadius: '2px', letterSpacing: '0.05em' }}>
                  SALE
                </span>
              )}
            </div>

            <div style={{ width: '100%', height: '1px', backgroundColor: 'rgba(13,13,13,0.1)', marginBottom: '2rem' }} />

            {/* Description */}
            {(() => {
              const descriptionText: string = (product.description || '').trim()
              const isLong = descriptionText.length > 220
              return (
                <div
                  style={{
                    backgroundColor: '#FAF8F5',
                    border: '1px solid rgba(13,13,13,0.08)',
                    borderRadius: '6px',
                    padding: '1.25rem 1.35rem',
                    marginBottom: '2rem',
                  }}
                >
                  <h2
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.18em',
                      color: '#0D0D0D',
                      marginBottom: '0.75rem',
                      paddingBottom: '0.6rem',
                      borderBottom: '1px solid rgba(13,13,13,0.08)',
                    }}
                  >
                    Description
                  </h2>
                  {descriptionText ? (
                    <>
                      <div
                        className={!descExpanded && isLong ? 'line-clamp-4' : ''}
                        style={{
                          fontSize: '0.92rem',
                          color: '#5A5550',
                          lineHeight: 1.8,
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {descriptionText}
                      </div>
                      {isLong && (
                        <button
                          type="button"
                          onClick={() => setDescExpanded(prev => !prev)}
                          style={{
                            marginTop: '0.65rem',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#B8882C',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            letterSpacing: '0.04em',
                            textDecoration: 'underline',
                            textUnderlineOffset: '3px',
                          }}
                        >
                          {descExpanded ? 'See less' : 'See more'}
                        </button>
                      )}
                    </>
                  ) : (
                    <p style={{ fontSize: '0.88rem', color: '#8A837C', fontStyle: 'italic', margin: 0 }}>
                      No description provided for this item.
                    </p>
                  )}
                </div>
              )
            })()}

            {/* Sizes */}
            {sizes.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem' }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#1A1F26', margin: 0 }}>
                    Size
                    {selectedSize && <span style={{ fontWeight: 400, color: 'var(--color-store-primary, #1E293B)', textTransform: 'none', letterSpacing: 0, marginLeft: '0.5rem' }}>— {selectedSize}</span>}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-store-primary, #1E293B)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    Size Guide
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {sizes.map((size: string) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size === selectedSize ? null : size)}
                      style={{
                        padding: '0.5rem 1rem',
                        border: size === selectedSize ? '2px solid #0D0D0D' : '1px solid rgba(13,13,13,0.2)',
                        backgroundColor: size === selectedSize ? '#0D0D0D' : 'transparent',
                        color: size === selectedSize ? '#fff' : '#0D0D0D',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        borderRadius: '2px',
                        transition: 'all 0.15s',
                        minWidth: '48px',
                        textAlign: 'center'
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colours */}
            {colors.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#0D0D0D', marginBottom: '0.875rem' }}>
                  Colour
                  {selectedColor && <span style={{ fontWeight: 400, color: '#B8882C', textTransform: 'none', letterSpacing: 0, marginLeft: '0.5rem' }}>— {selectedColor.name}</span>}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {colors.map((c, i) => {
                    const isSelected = selectedColor?.hex === c.hex
                    return (
                      <button
                        key={i}
                        title={c.name}
                        onClick={() => setSelectedColor(isSelected ? null : c)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: c.hex,
                          border: isSelected ? '2px solid #B8882C' : '2px solid rgba(13,13,13,0.15)',
                          cursor: 'pointer',
                          outline: 'none',
                          boxShadow: isSelected ? '0 0 0 2px rgba(184,136,44,0.3)' : 'none',
                          transition: 'border-color 0.2s, box-shadow 0.2s',
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            )}

            {/* Stock indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <div style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: product.stock_quantity > 0 ? '#22c55e' : '#ef4444', flexShrink: 0 }} />
              <span style={{ fontSize: '0.78rem', color: '#7A7069', fontWeight: 500 }}>
                {product.stock_quantity > 10 ? 'In Stock' : product.stock_quantity > 0 ? 'Only ' + product.stock_quantity + ' left' : 'Out of Stock'}
              </span>
            </div>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0}
                style={{
                  width: '100%',
                  padding: '1.1rem',
                  backgroundColor: addedToCart ? '#22c55e' : '#0D0D0D',
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  border: 'none',
                  cursor: product.stock_quantity === 0 ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.25s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  opacity: product.stock_quantity === 0 ? 0.5 : 1
                }}
              >
                <ShoppingBag size={16} />
                {addedToCart ? 'Added to Cart!' : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                disabled={wishlistLoading}
                style={{
                  width: '100%',
                  padding: '1.05rem',
                  backgroundColor: wishlisted ? '#FEF2F2' : 'transparent',
                  color: wishlisted ? '#DC2626' : '#0D0D0D',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  border: wishlisted ? '1.5px solid #DC2626' : '1.5px solid rgba(13,13,13,0.25)',
                  cursor: wishlistLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  opacity: wishlistLoading ? 0.6 : 1,
                }}
              >
                <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
                {wishlisted ? 'Saved for Later' : 'Save for Later'}
              </button>

              <a
                href={'https://wa.me/' + whatsapp + '?text=' + waMsg}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: '100%',
                  padding: '1.1rem',
                  backgroundColor: 'transparent',
                  color: '#0D0D0D',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  border: '1.5px solid rgba(13,13,13,0.25)',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                Enquire on WhatsApp
              </a>
            </div>

            {/* Trust details */}
            <div style={{ borderTop: '1px solid rgba(13,13,13,0.08)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {[
                { icon: '🔒', text: 'Secure checkout' },
                { icon: '🚚', text: 'Delivery across Nigeria' },
                { icon: '✨', text: 'Authentic & quality-guaranteed' },
              ].map(({ icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.8rem', color: '#7A7069' }}>
                  <span>{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── REFERENCE MEDIA / GALLERY SECTION ──────────────────── */}
      {refMedia.length > 0 && (
        <section style={{ backgroundColor: '#0D0D0D', padding: '80px 0' }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <p style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#B8882C', marginBottom: '0.75rem' }}>
              Gallery
            </p>
            <h2 className="font-display font-bold" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', color: '#fff', marginBottom: '3rem' }}>
              See it up close.
            </h2>
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {refMedia.map((m: any, i: number) => (
                <div
                  key={i}
                  onClick={() => {
                    setActiveMediaIdx(images.length + i)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="relative overflow-hidden cursor-pointer group break-inside-avoid"
                  style={{ backgroundColor: '#1A1A1A', borderRadius: '4px' }}
                >
                  {m.isVideo ? (
                    <>
                      <video src={m.url} muted playsInline className="w-full h-auto max-h-[75vh] object-contain block" />
                      <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                        <Play size={28} style={{ color: '#B8882C' }} />
                      </div>
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt={m.caption || product.name} className="w-full h-auto block group-hover:scale-105 transition-transform duration-500" />
                  )}
                  {m.caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-3" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
                      <p style={{ color: '#fff', fontSize: '0.75rem', fontWeight: 500 }}>{m.caption}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RELATED PRODUCTS ────────────────────────────────────── */}
      {relatedProducts.length > 0 && (
        <section style={{ backgroundColor: '#F5F4F0', padding: '80px 0' }}>
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <p style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#B8882C', marginBottom: '0.75rem' }}>
              You Might Also Like
            </p>
            <h2 className="font-display font-bold" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', color: '#0D0D0D', marginBottom: '2.5rem' }}>
              More from the collection.
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel: any) => {
                const relPrimary = rel.product_images?.find((img: any) => img.is_primary) || rel.product_images?.[0]
                return (
                  <Link key={rel.id} href={`${basePath}/shop/${rel.slug}`} style={{ display: 'block' }} className="group">
                    <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', backgroundColor: '#E8E5DF', overflow: 'hidden', marginBottom: '1rem' }}>
                      {relPrimary ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={relPrimary.url} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ color: 'rgba(13,13,13,0.2)', fontSize: '0.75rem' }}>No Image</div>
                      )}
                    </div>
                    <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#B8882C', marginBottom: '0.25rem' }}>{rel.categories?.name}</p>
                    <h3 className="font-display font-bold" style={{ fontSize: '1rem', color: '#0D0D0D', marginBottom: '0.25rem' }}>{rel.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#7A7069', fontFamily: 'monospace' }}>{formatPrice(rel.price_kobo)}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(26,31,38,0.65)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-white rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-[#1A1F26]">Size Guide</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="text-sm font-semibold text-[#6B7280] hover:text-[var(--color-store-primary,#1E293B)]"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-[#6B7280] mb-4">
              Unsure about your fit? Chat with us on WhatsApp (09037403429) for exact measurements.
            </p>
            <div className="space-y-5 text-xs">
              <div>
                <h4 className="font-bold uppercase tracking-wider text-[var(--color-store-primary,#1E293B)] mb-2">Wears (Male &amp; Female)</h4>
                <div className="grid grid-cols-5 gap-2 text-center font-medium bg-[#FAF8F5] p-3 rounded">
                  <div><span className="block font-bold">S</span>UK 6–8</div>
                  <div><span className="block font-bold">M</span>UK 10–12</div>
                  <div><span className="block font-bold">L</span>UK 14</div>
                  <div><span className="block font-bold">XL</span>UK 16</div>
                  <div><span className="block font-bold">XXL</span>UK 18+</div>
                </div>
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-wider text-[var(--color-store-primary,#1E293B)] mb-2">Shoes (EU / UK)</h4>
                <div className="grid grid-cols-4 gap-2 text-center font-medium bg-[#FAF8F5] p-3 rounded">
                  <div>EU 37 / UK 4</div>
                  <div>EU 38 / UK 5</div>
                  <div>EU 39 / UK 6</div>
                  <div>EU 40 / UK 7</div>
                  <div>EU 41 / UK 7.5</div>
                  <div>EU 42 / UK 8</div>
                  <div>EU 43 / UK 9</div>
                  <div>EU 44–45 / UK 10+</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FLOATING ADD TO CART BAR ────────────────────────────── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40"
        style={{
          backgroundColor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid rgba(13,13,13,0.1)',
          boxShadow: '0 -6px 24px rgba(0,0,0,0.08)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display font-bold text-sm sm:text-base" style={{ color: '#0D0D0D', margin: 0 }}>
              {product.name}
            </p>
            <p className="text-xs sm:text-sm font-bold" style={{ color: '#B8882C', fontFamily: 'monospace', margin: 0 }}>
              {formatPrice(product.price_kobo)}
              {selectedSize ? ` · ${selectedSize}` : ''}
              {selectedColor ? ` · ${selectedColor.name}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0}
            className="flex-shrink-0 flex items-center justify-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-sm font-bold uppercase tracking-wider text-xs sm:text-sm transition-colors"
            style={{
              backgroundColor: addedToCart ? '#22c55e' : '#0D0D0D',
              color: '#fff',
              border: 'none',
              cursor: product.stock_quantity === 0 ? 'not-allowed' : 'pointer',
              opacity: product.stock_quantity === 0 ? 0.5 : 1,
            }}
          >
            <ShoppingBag size={16} />
            {addedToCart ? 'Added!' : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
