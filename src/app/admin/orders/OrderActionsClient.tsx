'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Clock } from 'lucide-react'
import { confirmDirectTransferPayment, expireStalePendingOrders } from './actions'

export function ConfirmPaymentButton({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleConfirm = async () => {
    if (!confirm('Confirm that bank transfer payment has been received for this order?')) return
    setLoading(true)
    const res = await confirmDirectTransferPayment(orderId)
    setLoading(false)
    if (!res.success) {
      alert('Failed to confirm payment: ' + res.error)
      return
    }
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={handleConfirm}
      disabled={loading}
      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-green-600 hover:bg-green-700 text-white transition disabled:opacity-50"
    >
      <CheckCircle2 size={12} />
      {loading ? 'Confirming…' : 'Confirm Payment'}
    </button>
  )
}

export function ExpireStaleButton() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleExpire = async () => {
    if (!confirm('Cancel all pending bank transfer orders older than 48 hours?')) return
    setLoading(true)
    const res = await expireStalePendingOrders()
    setLoading(false)
    if (!res.success) {
      alert('Failed to expire orders: ' + res.error)
      return
    }
    alert(`Cancelled ${res.count ?? 0} stale pending order(s).`)
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={handleExpire}
      disabled={loading}
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-md border border-[#E8E5DF] bg-white hover:bg-[#F5F4F0] text-[#0D0D0D] transition disabled:opacity-50"
    >
      <Clock size={14} className="text-[#B8882C]" />
      {loading ? 'Expiring…' : 'Expire Pending (>48h)'}
    </button>
  )
}
