import { query } from '@/lib/db'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { getCurrentAdminStore } from '@/lib/current-store'
import { formatPrice } from '@/lib/utils'

export const dynamic = 'force-dynamic'

function getStatusBadgeClass(status: string) {
  if (status === 'paid') return 'bg-green-100 text-green-800'
  if (status === 'pending') return 'bg-yellow-100 text-yellow-800'
  if (status === 'cancelled') return 'bg-red-100 text-red-800'
  return 'bg-blue-100 text-blue-800'
}

export default async function AdminTransactionsPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const store = await getCurrentAdminStore()
  let orders: any[] = []
  if (store?.id) {
    try {
      orders = await query(
        'SELECT id, payment_reference, customer_email, shipping_address, total_amount_kobo, status, created_at FROM orders WHERE store_id = $1 ORDER BY created_at DESC',
        [store.id]
      )
    } catch (error) {
      console.error('Error fetching transactions:', error)
    }
  }

  const transactions = orders || []

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-[#0D0D0D] mb-1">Transactions</h1>
        <p className="text-sm text-[#7A7069]">Real-time view of all financial transactions and payment references.</p>
      </div>

      <div className="bg-white rounded-xl border border-[rgba(13,13,13,0.1)] overflow-hidden shadow-sm">
        {transactions.length === 0 ? (
          <div className="p-12 text-center text-[#7A7069] text-sm">
            No transactions found.
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[rgba(13,13,13,0.08)]">
              {transactions.map((tx: any) => (
                <div key={tx.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0D0D0D] truncate">
                        {tx.shipping_address?.name || tx.customer_email}
                      </div>
                      <div className="text-xs text-[#7A7069] truncate">{tx.customer_email}</div>
                    </div>
                    <div className="text-sm font-bold text-[#0D0D0D] whitespace-nowrap">
                      {formatPrice(tx.total_amount_kobo)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className={`px-2 py-0.5 inline-flex text-[11px] leading-5 font-semibold rounded-full ${getStatusBadgeClass(tx.status)}`}>
                      {String(tx.status || '').toUpperCase()}
                    </span>
                    <div className="text-right min-w-0">
                      <div className="text-[11px] font-mono text-[#7A7069] truncate">{tx.payment_reference}</div>
                      <div className="text-[11px] text-[#A19D98]">
                        {new Date(tx.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-[rgba(13,13,13,0.08)] text-sm">
                <thead className="bg-[#F9F8F6] border-b border-[rgba(13,13,13,0.1)]">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Reference</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[#7A7069] uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[rgba(13,13,13,0.08)]">
                  {transactions.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-[#F9F8F6] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-[#7A7069]">
                        {new Date(tx.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-[#7A7069]">
                        {tx.payment_reference}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-[#0D0D0D]">{tx.shipping_address?.name || tx.customer_email}</div>
                        <div className="text-xs text-[#7A7069]">{tx.customer_email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-[#0D0D0D]">
                        {formatPrice(tx.total_amount_kobo)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(tx.status)}`}>
                          {String(tx.status || '').toUpperCase()}
                        </span>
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
