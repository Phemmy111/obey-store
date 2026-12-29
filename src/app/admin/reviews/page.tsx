import { query } from '@/lib/db'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import ReviewsManagerClient from './ReviewsManagerClient'

export const dynamic = 'force-dynamic'

export default async function AdminReviewsPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const reviews = await query(
    `SELECT
       r.id,
       r.product_id,
       r.order_id,
       r.rating,
       r.comment,
       r.customer_name,
       r.customer_email,
       r.is_approved,
       r.created_at,
       o.payment_reference AS order_reference,
       json_build_object(
         'id', p.id,
         'name', p.name,
         'slug', p.slug,
         'image', (
           SELECT pm.url FROM product_media pm
           WHERE pm.product_id = p.id
           ORDER BY pm.is_primary DESC, pm.display_order ASC
           LIMIT 1
         )
       ) AS products
     FROM reviews r
     LEFT JOIN products p ON p.id = r.product_id
     LEFT JOIN orders o ON o.id = r.order_id
     ORDER BY r.created_at DESC`
  )

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-[#0D0D0D] mb-2">Product Reviews</h1>
        <p className="text-[#7A7069] text-sm">
          View full review details, product information, ratings, and moderate customer feedback submitted after delivery.
        </p>
      </div>
      <ReviewsManagerClient initialReviews={reviews || []} />
    </div>
  )
}
