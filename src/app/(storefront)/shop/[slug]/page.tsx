import { getProductBySlug, getRelatedProducts } from '@/lib/supabase/storefront'
import { notFound } from 'next/navigation'
import ProductDetailClient from '@/components/product/ProductDetailClient'
import { query } from '@/lib/db'
import ProductReviews from '@/components/product/ProductReviews'
import { getCurrentStoreBasePath } from '@/lib/current-store'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, basePath] = await Promise.all([
    getProductBySlug(slug),
    getCurrentStoreBasePath(),
  ])

  if (!product) notFound()

  const reviews = await query<any>(
    'SELECT id, rating, comment, customer_name, created_at FROM reviews WHERE product_id = $1 AND is_approved = true ORDER BY created_at DESC',
    [product.id]
  )

  const relatedProducts = await getRelatedProducts(product.categories?.slug || '', product.slug)

  return (
    <>
      <ProductDetailClient product={product} relatedProducts={relatedProducts} basePath={basePath} />
      <ProductReviews reviews={reviews || []} productId={product.id} />
    </>
  )
}
