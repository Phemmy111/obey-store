import { NextRequest, NextResponse } from 'next/server'
import { queryOne } from '@/lib/db'
import { getStoreBySlug } from '@/lib/stores'
import { verifyIntegrationSecret } from '@/lib/obey-business'

export async function GET(req: NextRequest) {
  if (!verifyIntegrationSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const slug = req.nextUrl.searchParams.get('store')?.trim().toLowerCase()
  const ref = req.nextUrl.searchParams.get('ref')?.trim()
  const contact = req.nextUrl.searchParams.get('contact')?.trim().toLowerCase()

  if (!slug || !ref || !contact) {
    return NextResponse.json(
      { error: 'Missing required parameters: store, ref, contact' },
      { status: 400 }
    )
  }

  const store = await getStoreBySlug(slug)
  if (!store) {
    return NextResponse.json({ error: 'Store not found' }, { status: 404 })
  }

  const order = await queryOne<any>(
    `SELECT id, order_number, status, total_kobo, payment_status, customer_email, customer_phone, created_at, updated_at
     FROM orders
     WHERE store_id = $1
       AND (LOWER(COALESCE(order_number, '')) = LOWER($2) OR id::text = $2)
       AND (LOWER(COALESCE(customer_email, '')) = $3 OR LOWER(COALESCE(customer_phone, '')) = $3)
     LIMIT 1`,
    [store.id, ref, contact]
  ).catch(() => null)

  if (!order) {
    return NextResponse.json({ found: false, message: 'No matching order found' }, { status: 404 })
  }

  return NextResponse.json({
    found: true,
    order: {
      id: order.id,
      orderNumber: order.order_number || order.id,
      status: order.status,
      paymentStatus: order.payment_status,
      totalKobo: Number(order.total_kobo || 0),
      currency: store.currency || 'NGN',
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    },
  })
}
