'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { getCurrentAdminStore } from '@/lib/current-store'

export async function updateOrderStatus(orderId: string, status: string) {
  const store = await getCurrentAdminStore()
  if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

  const order = await queryOne<{
    customer_email: string
    payment_reference: string
    shipping_address: { name?: string } | null
  }>(
    'SELECT customer_email, payment_reference, shipping_address FROM orders WHERE id = $1 AND store_id = $2 LIMIT 1',
    [orderId, store.id]
  )

  if (!order) return { success: false, error: 'Order not found' }

  const customerName = order.shipping_address?.name || order.customer_email

  try {
    await query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 AND store_id = $3',
      [status, orderId, store.id]
    )
  } catch (error: any) {
    return { success: false, error: error.message }
  }

  // Send email notification
  try {
    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'bhettycollection@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD || ''
      }
    })

    const statusMessages: Record<string, string> = {
      'paid': 'Your payment has been confirmed! We are now preparing your order.',
      'processing': 'Your order is currently being processed and prepared for shipment.',
      'shipped': 'Great news! Your order has shipped and is on its way to you.',
      'delivered': 'Your order has been delivered! We hope you love your new pieces.',
      'cancelled': 'Your order has been cancelled.'
    }

    const message = statusMessages[status] || `Your order status has been updated to: ${status}.`
    const brandName = store.name
    const accent = store.primary_color || '#B8882C'
    const whatsappLine = store.whatsapp_number
      ? ` or WhatsApp us at ${store.whatsapp_number}`
      : ''

    const html = `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#fff;color:#0D0D0D;border:1px solid #E8E5DF;">
        <div style="background:#0D0D0D;padding:32px 40px;text-align:center">
          <h1 style="color:${accent};font-size:22px;margin:0;letter-spacing:0.06em">${brandName}</h1>
        </div>
        <div style="padding:40px">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 16px">Order Update</h2>
          <p style="color:#7A7069;margin:0 0 16px;font-size:16px;">Hi ${customerName},</p>
          <p style="color:#0D0D0D;margin:0 0 24px;font-size:16px;font-weight:bold;">${message}</p>
          <div style="background:#F5F4F0;border-radius:6px;padding:16px 20px;margin-bottom:24px">
            <p style="margin:0;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:${accent};font-weight:600">Order Reference</p>
            <p style="margin:4px 0 0;font-family:monospace;font-size:14px;color:#0D0D0D">${order.payment_reference}</p>
          </div>
          <p style="margin:32px 0 0;font-size:13px;color:#7A7069">For any enquiries, reply to this email${whatsappLine}.</p>
        </div>
      </div>
    `

    await transporter.sendMail({
      from: `"${brandName}" <${process.env.GMAIL_USER || 'bhettycollection@gmail.com'}>`,
      to: order.customer_email,
      subject: `Order Update (${status.toUpperCase()}) — ${brandName}`,
      html,
    })
  } catch (err) {
    console.error('Failed to send status update email:', err)
  }

  revalidatePath('/admin/orders')
  return { success: true }
}

export async function confirmDirectTransferPayment(orderId: string) {
  const store = await getCurrentAdminStore()
  if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

  const order = await queryOne<{ id: string; status: string }>(
    'SELECT id, status FROM orders WHERE id = $1 AND store_id = $2 LIMIT 1',
    [orderId, store.id]
  )

  if (!order) return { success: false, error: 'Order not found' }
  if (order.status !== 'pending') return { success: false, error: 'Order is not pending' }

  try {
    await query(
      `UPDATE orders SET status = 'paid', updated_at = NOW() WHERE id = $1 AND store_id = $2`,
      [orderId, store.id]
    )

    const items = await query<{ product_id: string | null; quantity: number }>(
      'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
      [orderId]
    )
    for (const item of items) {
      if (!item?.product_id) continue
      await query(
        'UPDATE products SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) - $1) WHERE id = $2 AND store_id = $3',
        [Number(item.quantity) || 1, item.product_id, store.id]
      )
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }

  // Send status update email (non-blocking)
  await updateOrderStatus(orderId, 'paid').catch(() => {})

  revalidatePath('/admin/orders')
  return { success: true }
}

export async function expireStalePendingOrders() {
  const store = await getCurrentAdminStore()
  if (!store) return { success: false, error: 'Unauthorized: no store found for user' }
  try {
    const expired = await query<{ id: string }>(
      `UPDATE orders
       SET status = 'cancelled', updated_at = NOW()
       WHERE store_id = $1
         AND status = 'pending'
         AND payment_reference LIKE 'BT-%'
         AND created_at < NOW() - INTERVAL '48 hours'
       RETURNING id`,
      [store.id]
    )
    revalidatePath('/admin/orders')
    return { success: true, count: expired.length }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

