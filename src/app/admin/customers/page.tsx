import { query } from '@/lib/db'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getCurrentAdminStore } from '@/lib/current-store'
import { formatPrice } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function AdminCustomersPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const store = await getCurrentAdminStore()
  let orders: any[] = []
  if (store?.id) {
    try {
      orders = await query(
        'SELECT customer_email, shipping_address, total_amount_kobo, created_at FROM orders WHERE store_id = $1 ORDER BY created_at DESC',
        [store.id]
      )
    } catch (error) {
      console.error('Error fetching orders for customers:', error)
    }
  }

  const customersMap = new Map<string, any>()
  ;(orders || []).forEach((order: any) => {
    const email = order.customer_email?.toLowerCase()
    if (!email) return
    const addr = order.shipping_address || {}
    if (!customersMap.has(email)) {
      customersMap.set(email, {
        email,
        name: addr.name || order.customer_email,
        phone: addr.phone || '',
        totalSpent: 0,
        orderCount: 0,
        lastOrderDate: order.created_at,
      })
    }
    const customer = customersMap.get(email)
    customer.totalSpent += Number(order.total_amount_kobo || 0)
    customer.orderCount += 1
  })

  const customers = Array.from(customersMap.values()).sort((a, b) => b.totalSpent - a.totalSpent)

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-[#0D0D0D] mb-1">Customers</h1>
        <p className="text-sm text-[#7A7069]">Real-time database of your buyers based on order history.</p>
      </div>

      <div className="bg-white rounded-xl border border-[rgba(13,13,13,0.1)] overflow-hidden shadow-sm">
        {customers.length === 0 ? (
          <div className="p-12 text-center text-[#7A7069] text-sm">
            No customers found yet.
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[rgba(13,13,13,0.08)]">
              {customers.map((cust: any) => (
                <div key={cust.email} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0D0D0D] truncate">{cust.name}</div>
                      <div className="text-xs text-[#7A7069] truncate">{cust.email}</div>
                      {cust.phone && <div className="text-xs text-[#7A7069]">{cust.phone}</div>}
                    </div>
                    <div className="text-sm font-bold text-[#B8882C] whitespace-nowrap">
                      {formatPrice(cust.totalSpent)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#7A7069] pt-1">
                    <span>{cust.orderCount} {cust.orderCount === 1 ? 'order' : 'orders'}</span>
                    <span>Last: {new Date(cust.lastOrderDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-[rgba(13,13,13,0.08)] text-sm">
                <thead className="bg-[#F9F8F6] border-b border-[rgba(13,13,13,0.1)]">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Orders</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Total Spent</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Last Order</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[rgba(13,13,13,0.08)]">
                  {customers.map((cust: any) => (
                    <tr key={cust.email} className="hover:bg-[#F9F8F6] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-[#0D0D0D]">
                        {cust.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-[#0D0D0D]">{cust.email}</div>
                        <div className="text-xs text-[#7A7069]">{cust.phone || 'No phone'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[#7A7069]">
                        {cust.orderCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-[#B8882C]">
                        {formatPrice(cust.totalSpent)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-[#7A7069]">
                        {new Date(cust.lastOrderDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
