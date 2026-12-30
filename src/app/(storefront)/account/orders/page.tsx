import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { query } from '@/lib/db'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { Package } from 'lucide-react'
import { ReviewForm } from '@/components/ReviewForm'
import { getCurrentStoreBasePath } from '@/lib/current-store'

export const dynamic = 'force-dynamic'

export default async function CustomerOrdersPage() {
  const [user, basePath] = await Promise.all([
    currentUser(),
    getCurrentStoreBasePath(),
  ])
  if (!user) {
    redirect(`/sign-in?redirect_url=${encodeURIComponent(`${basePath}/account/orders`)}`)
  }

  const email = user.emailAddresses[0].emailAddress
  const orders = await query<Record<string, any>>(
    `SELECT o.*,
       COALESCE(
         (SELECT json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'product_name', oi.product_name,
              'quantity', oi.quantity,
              'unit_price_kobo', oi.unit_price_kobo,
              'image', (
                SELECT pm.url FROM product_media pm
                WHERE pm.product_id = oi.product_id
                ORDER BY pm.is_primary DESC, pm.display_order ASC
                LIMIT 1
              )
            )
          )
          FROM order_items oi WHERE oi.order_id = o.id),
         '[]'::json
       ) AS order_items
     FROM orders o
     WHERE o.customer_id = $1 OR LOWER(o.customer_email) = LOWER($2)
     ORDER BY o.created_at DESC`,
    [user.id, email]
  )

  return (
    <div className="max-w-4xl mx-auto px-5 py-24 sm:py-32 min-h-screen">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-[#0D0D0D] mb-2">My Orders</h1>
        <p className="text-[#7A7069]">Track and manage your past purchases.</p>
      </div>

      {(!orders || orders.length === 0) ? (
        <div className="text-center py-20 bg-white border border-[rgba(13,13,13,0.1)] rounded-lg">
          <Package className="w-12 h-12 text-[#E8E5DF] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#0D0D0D] mb-2">No orders yet</h2>
          <p className="text-[#7A7069] mb-6">Looks like you haven&apos;t made a purchase yet.</p>
          <Link
            href={`${basePath}/shop`}
            className="inline-block bg-[#0D0D0D] text-white px-6 py-3 rounded text-sm font-semibold tracking-wider uppercase hover:bg-[#B8882C] transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => {
            const ref = String(order.payment_reference || '')
            const addr = order.shipping_address || {}
            const items: any[] = Array.isArray(order.order_items) ? order.order_items : []
            const addressText = typeof addr === 'string' ? addr : (addr.address || '')

            return (
              <div key={order.id} className="bg-white border border-[rgba(13,13,13,0.1)] rounded-lg overflow-hidden">
                {/* Order Header */}
                <div className="bg-[#F9F8F6] px-6 py-4 border-b border-[rgba(13,13,13,0.1)] flex flex-wrap gap-4 justify-between items-center">
                  <div>
                    <p className="text-xs text-[#7A7069] uppercase tracking-wider font-semibold mb-1">Order Placed</p>
                    <p className="text-sm font-medium text-[#0D0D0D]">
                      {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7A7069] uppercase tracking-wider font-semibold mb-1">Total</p>
                    <p className="text-sm font-medium text-[#0D0D0D]">{formatPrice(order.total_amount_kobo)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7A7069] uppercase tracking-wider font-semibold mb-1">Order Ref</p>
                    <p className="text-sm font-mono text-[#0D0D0D]">{ref}</p>
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      order.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-[#E8E5DF] text-[#0D0D0D]'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-4">
                    {items.map((item, i) => (
                      <div key={i} className="flex flex-col gap-2">
                        <div className="flex gap-4 items-center">
                          <div className="w-16 h-16 bg-[#F5F4F0] rounded overflow-hidden flex-shrink-0 relative">
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image} alt={item.product_name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-[#A19D98]">No image</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-[#0D0D0D] truncate">{item.product_name}</h4>
                            <div className="text-xs text-[#7A7069] mt-1 space-x-2">
                              <span>Qty: {item.quantity}</span>
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-[#0D0D0D]">
                            {formatPrice(Number(item.unit_price_kobo) * Number(item.quantity))}
                          </div>
                        </div>
                        {order.status === 'delivered' && item.product_id && (
                          <div className="pl-20">
                            <ReviewForm
                              productId={item.product_id}
                              productName={item.product_name}
                              orderId={order.id}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Delivery & Status tracking */}
                  <div className="mt-6 pt-6 border-t border-[rgba(13,13,13,0.1)]">
                    <h4 className="text-xs font-bold text-[#0D0D0D] uppercase tracking-wider mb-2">Delivery Details</h4>
                    {addressText && <p className="text-sm text-[#7A7069]">{addressText}</p>}

                    {order.status === 'pending' && (
                      <p className="text-sm text-amber-700 mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        Awaiting payment confirmation. Complete your transfer and send your receipt on WhatsApp.
                      </p>
                    )}
                    {order.status === 'paid' && (
                      <p className="text-sm text-[#B8882C] mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#B8882C] animate-pulse"></span>
                        Order confirmed. Preparing for shipment.
                      </p>
                    )}
                    {order.status === 'processing' && (
                      <p className="text-sm text-[#B8882C] mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#B8882C] animate-pulse"></span>
                        Your order is currently being processed.
                      </p>
                    )}
                    {order.status === 'shipped' && (
                      <p className="text-sm text-blue-600 mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        Your order has shipped and is on its way!
                      </p>
                    )}
                    {order.status === 'delivered' && (
                      <p className="text-sm text-green-600 mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-600"></span>
                        Package delivered. Thank you for shopping with us!
                      </p>
                    )}
                    {order.status === 'cancelled' && (
                      <p className="text-sm text-red-600 mt-3 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-600"></span>
                        This order has been cancelled.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
