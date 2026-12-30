import { getProductBySlug, getRelatedProducts } from '@/lib/supabase/storefront'
import { notFound } from 'next/navigation'
import ProductDetailClient from '@/components/product/ProductDetailClient'
import { query } from '@/lib/db'
import ProductReviews from '@/components/product/ProductReviews'
import { getCurrentStorefront, getCurrentStoreBasePath } from '@/lib/current-store'
import { getSiteContactSettings } from '@/lib/site-settings'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, basePath, store] = await Promise.all([
    getProductBySlug(slug),
    getCurrentStoreBasePath(),
    getCurrentStorefront(),
  ])

  if (!product) notFound()

  const [reviews, relatedProducts, contact] = await Promise.all([
    query<any>(
      'SELECT id, rating, comment, customer_name, created_at FROM reviews WHERE product_id = $1 AND is_approved = true ORDER BY created_at DESC',
      [product.id]
    ),
    getRelatedProducts(product.categories?.slug || '', product.slug),
    getSiteContactSettings(store?.id),
  ])
  const whatsappNumber = (store?.whatsapp_number || contact.whatsappNumber || '').replace(/[^0-9]/g, '')

  return (
    <>
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
        basePath={basePath}
        whatsappNumber={whatsappNumber}
      />
      <ProductReviews reviews={reviews || []} productId={product.id} />
    </>
  )
}
