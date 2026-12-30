import { query } from '@/lib/db'
import { getCurrentAdminStore } from '@/lib/current-store'
import { formatPrice } from '@/lib/utils'
import { Search, Eye } from 'lucide-react'
import { StatusSelect } from './StatusSelect'
import { ConfirmPaymentButton, ExpireStaleButton } from './OrderActionsClient'

// Revalidate this page every 0 seconds (always fresh)
export const revalidate = 0

async function getOrders(storeId?: string) {
  if (!storeId) return []
  try {
    return await query<Record<string, any>>(
      `SELECT o.*,
        COALESCE(
          (SELECT json_agg(json_build_object('product_name', oi.product_name, 'quantity', oi.quantity, 'unit_price_kobo', oi.unit_price_kobo))
           FROM order_items oi WHERE oi.order_id = o.id),
          '[]'::json
        ) AS order_items
       FROM orders o
       WHERE o.store_id = $1
       ORDER BY o.created_at DESC`,
      [storeId]
    )
  } catch (error) {
    console.error('Error fetching orders:', error)
    return []
  }
}

export default async function OrdersPage() {
  const store = await getCurrentAdminStore()
  const orders = await getOrders(store?.id)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-[#0D0D0D] mb-2">Orders</h1>
          <p style={{ color: '#7A7069' }} className="text-sm">View and manage customer orders.</p>
        </div>
        <ExpireStaleButton />
      </div>

      <div className="bg-white rounded-xl border border-[rgba(13,13,13,0.1)] overflow-hidden shadow-sm">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-[#7A7069] text-sm">
            No orders found yet. When a customer checks out, it will appear here.
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[rgba(13,13,13,0.08)]">
              {orders.map((order) => {
                const ref = String(order.payment_reference || '')
                const isTransfer = ref.startsWith('BT-')
                const addr = order.shipping_address || {}
                const items: any[] = Array.isArray(order.order_items) ? order.order_items : []
                return (
                  <div key={order.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0D0D0D] truncate">{addr.name || order.customer_email}</div>
                        <div className="text-xs text-[#7A7069] truncate">{order.customer_email}</div>
                        {addr.phone && <div className="text-xs text-[#7A7069]">{addr.phone}</div>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold text-[#B8882C]">{formatPrice(order.total_amount_kobo)}</div>
                        <div className="text-[11px] text-[#7A7069]">
                          {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                        </div>
                      </div>
                    </div>

                    {items.length > 0 && (
                      <div className="text-xs text-[#7A7069] line-clamp-2">
                        {items.map((i: any) => `${i.quantity}x ${i.product_name}`).join(', ')}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusSelect orderId={order.id} currentStatus={order.status} />
                        {order.status === 'pending' && isTransfer && (
                          <ConfirmPaymentButton orderId={order.id} />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isTransfer && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-green-100 text-green-800">
                            Transfer
                          </span>
                        )}
                        <span className="text-[11px] text-[#A19D98] font-mono">
                          {ref.substring(0, 12)}{ref.length > 12 ? '...' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm text-[#0D0D0D]">
                <thead className="text-xs uppercase bg-[#F9F8F6] text-[#7A7069] border-b border-[rgba(13,13,13,0.1)]">
                  <tr>
                    <th className="px-6 py-4 font-semibold tracking-wider">Date</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Customer</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                    <th className="px-6 py-4 font-semibold tracking-wider">Items</th>
                    <th className="px-6 py-4 font-semibold tracking-wider text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(13,13,13,0.08)] bg-white">
                  {orders.map((order) => {
                    const ref = String(order.payment_reference || '')
                    const isTransfer = ref.startsWith('BT-')
                    const addr = order.shipping_address || {}
                    const items: any[] = Array.isArray(order.order_items) ? order.order_items : []
                    return (
                      <tr key={order.id} className="hover:bg-[#F9F8F6] transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-[#0D0D0D]">
                            {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </div>
                          <div className="text-xs text-[#7A7069] mt-1">
                            {new Date(order.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-[#0D0D0D]">{addr.name || order.customer_email}</div>
                          <div className="text-xs text-[#7A7069] mt-1">{order.customer_email}</div>
                          {addr.phone && <div className="text-xs text-[#7A7069]">{addr.phone}</div>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col items-start">
                            <StatusSelect orderId={order.id} currentStatus={order.status} />
                            {order.status === 'pending' && isTransfer && (
                              <ConfirmPaymentButton orderId={order.id} />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-[#7A7069] max-w-[250px] truncate">
                            {items.map((i: any) => `${i.quantity}x ${i.product_name}`).join(', ')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="text-sm font-bold text-[#B8882C]">{formatPrice(order.total_amount_kobo)}</div>
                          <div className="flex items-center justify-end gap-1.5 mt-1">
                            {isTransfer && (
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-green-100 text-green-800">
                                Transfer
                              </span>
                            )}
                            <span className="text-xs text-[#A19D98] font-mono">
                              {ref.substring(0, 12)}{ref.length > 12 ? '...' : ''}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
