'use server'

import { query, queryOne } from '@/lib/db'
import { getCurrentStorefront } from '@/lib/current-store'
import { formatPrice } from '@/lib/utils'
import { auth } from '@clerk/nextjs/server'

// ─── Neon Postgres ────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────
export interface OrderItem {
  productId: string
  name: string
  priceKobo: number
  quantity: number
  image?: string
  size?: string
  color?: string
}

export interface CheckoutPayload {
  reference: string
  customerName: string
  customerEmail: string
  customerPhone: string
  deliveryAddress: string
  items: OrderItem[]
  totalKobo: number
}

// ─── Verify Paystack payment then save order + send emails ───────────────────
export async function verifyAndSaveOrder(payload: CheckoutPayload): Promise<{
  success: boolean
  orderId?: string
  error?: string
}> {
  try {
    // 1. Verify with Paystack
    const paystackRes = await fetch(
      'https://api.paystack.co/transaction/verify/' + payload.reference,
      {
        headers: {
          Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET_KEY,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      },
    )

    const paystackData = await paystackRes.json()

    if (!paystackData.status || paystackData.data?.status !== 'success') {
      return { success: false, error: 'Payment verification failed: ' + (paystackData.message || 'Unknown error') }
    }

    const paidAmountKobo = paystackData.data.amount // Paystack returns in kobo
    if (paidAmountKobo < payload.totalKobo) {
      return { success: false, error: 'Paid amount does not match order total.' }
    }

    // 2. Save order to Neon Postgres (matching actual public.orders schema)
    const { userId } = await auth().catch(() => ({ userId: null as string | null }))
    if (userId) {
      await query(
        `INSERT INTO customers (id, email, full_name, phone)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [userId, payload.customerEmail, payload.customerName, payload.customerPhone]
      ).catch(() => {})
    }

    const shippingAddress = {
      name: payload.customerName,
      phone: payload.customerPhone,
      address: payload.deliveryAddress,
    }
    const store = await getCurrentStorefront()
    const order = await queryOne<{ id: string }>(
      `INSERT INTO orders (store_id, customer_id, payment_reference, customer_email, total_amount_kobo, delivery_fee_kobo, shipping_address, status, updated_at)
       VALUES ($1, $2, $3, $4, $5, 0, $6::jsonb, 'paid', NOW())
       RETURNING id`,
      [
        store?.id || null,
        userId || null,
        payload.reference,
        payload.customerEmail,
        payload.totalKobo,
        JSON.stringify(shippingAddress),
      ]
    )

    if (!order) throw new Error('DB error: Failed to create order')

    // 2.2 Save order items to order_items table
    for (const item of payload.items) {
      await query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_kobo, product_name)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, item.productId || null, item.quantity, item.priceKobo, item.name]
      )
    }

    // 2.5 Decrement stock for each item
    try {
      for (const item of payload.items) {
        if (!item.productId) continue
        await query(
          'UPDATE products SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) - $1) WHERE id = $2',
          [item.quantity, item.productId]
        )
      }
    } catch (stockErr) {
      console.error('Failed to decrement stock:', stockErr)
    }

    // 3. Send emails (non-blocking — don't fail order if email fails)
    await sendOrderEmails(payload, order.id).catch(err =>
      console.error('Email send failed (non-fatal):', err),
    )

    return { success: true, orderId: order.id }
  } catch (err: any) {
    console.error('verifyAndSaveOrder error:', err)
    return { success: false, error: err.message || 'Unexpected error' }
  }
}

// ─── Save pending Direct Bank Transfer (WhatsApp) order ───────────────────────
export async function createDirectTransferOrder(payload: Omit<CheckoutPayload, 'reference'>): Promise<{
  success: boolean
  orderId?: string
  reference?: string
  error?: string
}> {
  try {
    const { userId } = await auth().catch(() => ({ userId: null as string | null }))
    if (userId) {
      await query(
        `INSERT INTO customers (id, email, full_name, phone)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [userId, payload.customerEmail, payload.customerName, payload.customerPhone]
      ).catch(() => {})
    }

    const reference = 'BT-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase()
    const shippingAddress = {
      name: payload.customerName,
      phone: payload.customerPhone,
      address: payload.deliveryAddress,
    }

    const store = await getCurrentStorefront()
    const order = await queryOne<{ id: string }>(
      `INSERT INTO orders (store_id, customer_id, payment_reference, customer_email, total_amount_kobo, delivery_fee_kobo, shipping_address, status, updated_at)
       VALUES ($1, $2, $3, $4, $5, 0, $6::jsonb, 'pending', NOW())
       RETURNING id`,
      [
        store?.id || null,
        userId || null,
        reference,
        payload.customerEmail,
        payload.totalKobo,
        JSON.stringify(shippingAddress),
      ]
    )

    if (!order) throw new Error('DB error: Failed to create pending order')

    for (const item of payload.items) {
      await query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_kobo, product_name)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, item.productId || null, item.quantity, item.priceKobo, item.name]
      )
    }

    return { success: true, orderId: order.id, reference }
  } catch (err: any) {
    console.error('createDirectTransferOrder error:', err)
    return { success: false, error: err.message || 'Unexpected error' }
  }
}

// ─── Email sender ─────────────────────────────────────────────────────────────
async function sendOrderEmails(payload: CheckoutPayload, orderId: string) {
  const nodemailer = await import('nodemailer')
  const { getCurrentStorefront } = await import('@/lib/current-store')
  const store = await getCurrentStorefront()
  const storeName = store?.name || 'Obey Store'
  const gmailUser = process.env.GMAIL_USER || ''
  const storeEmail = store?.email || gmailUser
  const whatsapp = store?.whatsapp_number || ''

  if (!gmailUser) return

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: process.env.GMAIL_APP_PASSWORD || ''
    }
  })

  const itemRows = payload.items
    .map(item => {
      const variants: string[] = []
      if (item.size) variants.push('Size: ' + item.size)
      if (item.color) variants.push('Colour: ' + item.color)
      const variantStr = variants.length > 0 ? ' (' + variants.join(', ') + ')' : ''
      return (
        '<tr style="border-bottom:1px solid #E8E5DF">' +
        '<td style="padding:12px 8px;font-size:14px;color:#0D0D0D">' + item.name + variantStr + '</td>' +
        '<td style="padding:12px 8px;text-align:center;font-size:14px;color:#7A7069">' + item.quantity + '</td>' +
        '<td style="padding:12px 8px;text-align:right;font-size:14px;font-weight:600;color:#0D0D0D">' + formatPrice(item.priceKobo * item.quantity) + '</td>' +
        '</tr>'
      )
    })
    .join('')

  const totalLine = '<tr><td colspan="2" style="padding:16px 8px;font-weight:700;font-size:15px">Total</td><td style="padding:16px 8px;text-align:right;font-weight:700;font-size:15px;color:#B8882C">' + formatPrice(payload.totalKobo) + '</td></tr>'

  const tableHtml =
    '<table style="width:100%;border-collapse:collapse;margin:16px 0">' +
    '<thead><tr style="background:#F5F4F0"><th style="padding:10px 8px;text-align:left;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#7A7069">Item</th><th style="padding:10px 8px;text-align:center;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#7A7069">Qty</th><th style="padding:10px 8px;text-align:right;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#7A7069">Price</th></tr></thead>' +
    '<tbody>' + itemRows + '</tbody>' +
    '<tfoot>' + totalLine + '</tfoot>' +
    '</table>'

  const baseStyle = 'font-family:Georgia,serif;max-width:600px;margin:0 auto;background:#fff;color:#0D0D0D'
  const headerHtml = `<div style="background:#0D0D0D;padding:32px 40px;text-align:center"><h1 style="font-family:Georgia,serif;color:#B8882C;font-size:22px;margin:0;letter-spacing:0.06em">${storeName}</h1></div>`
  const footerHtml = `<div style="background:#F5F4F0;padding:24px 40px;text-align:center;font-size:12px;color:#7A7069;margin-top:40px"><p style="margin:0">${storeName}</p>${whatsapp ? `<p style="margin:6px 0 0">Questions? WhatsApp: ${whatsapp}</p>` : ''}</div>`

  // ── Customer confirmation ──────────────────────────────────────────────────
  const customerHtml =
    '<div style="' + baseStyle + '">' +
    headerHtml +
    '<div style="padding:40px">' +
    '<h2 style="font-size:20px;font-weight:700;margin:0 0 8px">Order Confirmed!</h2>' +
    '<p style="color:#7A7069;margin:0 0 24px">Hi ' + payload.customerName + ', thank you for your order. We\'re preparing it now and will be in touch shortly.</p>' +
    '<div style="background:#F5F4F0;border-radius:6px;padding:16px 20px;margin-bottom:24px">' +
    '<p style="margin:0;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#B8882C;font-weight:600">Order Reference</p>' +
    '<p style="margin:4px 0 0;font-family:monospace;font-size:14px;color:#0D0D0D">' + payload.reference + '</p>' +
    '</div>' +
    tableHtml +
    '<div style="background:#F5F4F0;border-radius:6px;padding:16px 20px;margin-top:24px">' +
    '<p style="margin:0;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#B8882C;font-weight:600">Delivery Address</p>' +
    '<p style="margin:4px 0 0;font-size:14px;color:#0D0D0D">' + payload.deliveryAddress + '</p>' +
    '</div>' +
    '<p style="margin:32px 0 0;font-size:13px;color:#7A7069">For any enquiries, reply to this email or WhatsApp us at +234 903 740 3429.</p>' +
    '</div>' +
    footerHtml +
    '</div>'

  // ── Admin notification ────────────────────────────────────────────────────
  const adminHtml =
    '<div style="' + baseStyle + '">' +
    headerHtml +
    '<div style="padding:40px">' +
    '<h2 style="font-size:20px;font-weight:700;margin:0 0 8px;color:#059669">New Order Received!</h2>' +
    '<p style="color:#7A7069;margin:0 0 24px">A new order has been placed and payment verified on Paystack.</p>' +
    '<div style="background:#F5F4F0;border-radius:6px;padding:16px 20px;margin-bottom:24px">' +
    '<p style="margin:0;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#B8882C;font-weight:600">Customer Details</p>' +
    '<p style="margin:8px 0 0;font-size:14px"><strong>Name:</strong> ' + payload.customerName + '</p>' +
    '<p style="margin:4px 0 0;font-size:14px"><strong>Email:</strong> ' + payload.customerEmail + '</p>' +
    '<p style="margin:4px 0 0;font-size:14px"><strong>Phone:</strong> ' + payload.customerPhone + '</p>' +
    '<p style="margin:4px 0 0;font-size:14px"><strong>Address:</strong> ' + payload.deliveryAddress + '</p>' +
    '<p style="margin:4px 0 0;font-size:14px"><strong>Reference:</strong> <span style="font-family:monospace">' + payload.reference + '</span></p>' +
    '<p style="margin:4px 0 0;font-size:14px"><strong>Order ID:</strong> <span style="font-family:monospace">' + orderId + '</span></p>' +
    '</div>' +
    tableHtml +
    '</div>' +
    footerHtml +
    '</div>'

  await Promise.all([
    transporter.sendMail({
      from: `"${storeName}" <${gmailUser}>`,
      to: payload.customerEmail,
      subject: `Your order is confirmed — ${storeName}`,
      html: customerHtml,
    }),
    transporter.sendMail({
      from: `"${storeName}" <${gmailUser}>`,
      to: storeEmail,
      subject: 'New order: ' + formatPrice(payload.totalKobo) + ' from ' + payload.customerName,
      html: adminHtml,
    }),
  ])
}
