'use server'
import { query, queryOne } from '@/lib/db'
import { auth, currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'

export async function submitReview(formData: {
  productId: string
  orderId: string
  rating: number
  comment: string
}) {
  const { userId } = await auth()
  if (!userId) return { success: false, error: 'Not logged in' }

  const user = await currentUser()
  const name =
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous'
  const email = user?.emailAddresses?.[0]?.emailAddress || ''

  const order = await queryOne<{ id: string; status: string; customer_email: string }>(
    'SELECT id, status, customer_email FROM orders WHERE id = $1 AND customer_email = $2 LIMIT 1',
    [formData.orderId, email]
  )

  if (!order) return { success: false, error: 'Order not found' }
  if (order.status !== 'delivered')
    return { success: false, error: 'You can only review delivered orders' }

  const existing = await queryOne<{ id: string }>(
    'SELECT id FROM reviews WHERE user_id = $1 AND product_id = $2 AND order_id = $3 LIMIT 1',
    [userId, formData.productId, formData.orderId]
  )

  if (existing) return { success: false, error: 'You have already reviewed this product' }

  await query(
    `INSERT INTO reviews (product_id, order_id, user_id, customer_name, customer_email, rating, comment, is_approved)
     VALUES ($1, $2, $3, $4, $5, $6, $7, false)`,
    [formData.productId, formData.orderId, userId, name, email, formData.rating, formData.comment]
  )

  revalidatePath(`/shop/${formData.productId}`)
  return { success: true }
}

export async function getProductReviews(productId: string) {
  return await query(
    'SELECT id, rating, comment, customer_name, created_at FROM reviews WHERE product_id = $1 AND is_approved = true ORDER BY created_at DESC',
    [productId]
  )
}

export async function approveReviewAdmin(reviewId: string, productId: string) {
  try {
    await query('UPDATE reviews SET is_approved = true WHERE id = $1', [reviewId])
    revalidatePath(`/shop/${productId}`)
    revalidatePath('/admin/reviews')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteReviewAdmin(reviewId: string, productId: string) {
  try {
    await query('DELETE FROM reviews WHERE id = $1', [reviewId])
    revalidatePath(`/shop/${productId}`)
    revalidatePath('/admin/reviews')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
