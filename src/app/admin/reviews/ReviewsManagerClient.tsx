'use client'

import { useState, useTransition, useMemo } from 'react'
import Link from 'next/link'
import { Star, Check, Trash2, Search, ExternalLink, Package, Calendar, Mail, Hash } from 'lucide-react'
import { approveReviewAdmin, deleteReviewAdmin } from '@/app/actions/reviews'

type FilterStatus = 'all' | 'pending' | 'approved'

export default function ReviewsManagerClient({ initialReviews }: { initialReviews: any[] }) {
  const [reviews, setReviews] = useState(initialReviews)
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterStatus>('all')

  const stats = useMemo(() => {
    const total = reviews.length
    const approved = reviews.filter(r => r.is_approved).length
    const pending = total - approved
    const avg = total > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total).toFixed(1)
      : '—'
    return { total, approved, pending, avg }
  }, [reviews])

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reviews.filter(r => {
      if (filter === 'pending' && r.is_approved) return false
      if (filter === 'approved' && !r.is_approved) return false
      if (!q) return true
      return (
        String(r.products?.name || '').toLowerCase().includes(q) ||
        String(r.customer_name || '').toLowerCase().includes(q) ||
        String(r.customer_email || '').toLowerCase().includes(q) ||
        String(r.comment || '').toLowerCase().includes(q) ||
        String(r.order_reference || '').toLowerCase().includes(q)
      )
    })
  }, [reviews, search, filter])

  const approveReview = (id: string, productId: string) => {
    startTransition(async () => {
      const res = await approveReviewAdmin(id, productId)
      if (res.success) {
        setReviews(prev => prev.map(r => (r.id === id ? { ...r, is_approved: true } : r)))
      } else {
        alert('Failed to approve review: ' + (res.error || 'Unknown error'))
      }
    })
  }

  const deleteReview = (id: string, productId: string) => {
    if (!confirm('Delete this review?')) return
    startTransition(async () => {
      const res = await deleteReviewAdmin(id, productId)
      if (res.success) {
        setReviews(prev => prev.filter(r => r.id !== id))
      } else {
        alert('Failed to delete review: ' + (res.error || 'Unknown error'))
      }
    })
  }

  const renderStars = (n: number) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={14}
        className={i < n ? 'fill-[#B8882C] text-[#B8882C]' : 'text-gray-300'}
      />
    ))

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E8E5DF] p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7069]">Total Reviews</p>
          <p className="text-2xl font-bold text-[#0D0D0D] mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E8E5DF] p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7069]">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E8E5DF] p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7069]">Approved</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E8E5DF] p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A7069]">Average Rating</p>
          <p className="text-2xl font-bold text-[#B8882C] mt-1 flex items-center gap-1.5">
            {stats.avg}
            {stats.total > 0 && <Star size={18} className="fill-[#B8882C] text-[#B8882C]" />}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A19D98]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search product, customer, comment, ref..."
            className="w-full bg-white border border-[#E8E5DF] rounded-md py-2 pl-9 pr-3 text-sm text-[#0D0D0D] focus:outline-none focus:border-[#B8882C]"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'pending', 'approved'] as FilterStatus[]).map(status => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                filter === status
                  ? 'bg-[#0D0D0D] text-white'
                  : 'bg-[#F5F4F0] text-[#7A7069] hover:bg-[#E8E5DF]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Review Cards */}
      <div className="space-y-4">
        {filteredReviews.map(r => (
          <div
            key={r.id}
            className="bg-white rounded-xl border border-[#E8E5DF] p-5 shadow-sm hover:border-[#B8882C]/40 transition-colors"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              {/* Product Info */}
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-16 h-16 rounded-lg border border-[#E8E5DF] bg-[#F5F4F0] overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {r.products?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.products.image}
                      alt={r.products?.name || 'Product'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package size={20} className="text-[#A19D98]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#0D0D0D] truncate">
                      {r.products?.name || 'Deleted Product'}
                    </h3>
                    {r.products?.slug && (
                      <Link
                        href={`/shop/${r.products.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8882C] hover:underline"
                      >
                        View <ExternalLink size={11} />
                      </Link>
                    )}
                  </div>

                  {/* Rating & Status */}
                  <div className="flex flex-wrap items-center gap-3 mt-1.5">
                    <div className="flex items-center gap-1">
                      {renderStars(Number(r.rating || 0))}
                      <span className="text-xs font-bold text-[#0D0D0D] ml-1">{r.rating} / 5</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        r.is_approved
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {!r.is_approved && (
                  <button
                    onClick={() => approveReview(r.id, r.product_id)}
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-green-600 hover:bg-green-700 text-white text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
                  >
                    <Check size={14} /> Approve
                  </button>
                )}
                <button
                  onClick={() => deleteReview(r.id, r.product_id)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold uppercase tracking-wider transition disabled:opacity-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>

            {/* Full Review Comment */}
            <div className="mt-4 p-4 rounded-lg bg-[#F9F8F6] border border-[#E8E5DF]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A7069] mb-1">
                Customer Comment
              </p>
              <p className="text-sm text-[#0D0D0D] leading-relaxed whitespace-pre-line">
                {r.comment || 'No written comment provided.'}
              </p>
            </div>

            {/* Meta Info: Customer, Email, Order Ref, Date */}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#7A7069]">
              <span className="font-semibold text-[#0D0D0D]">{r.customer_name || 'Anonymous'}</span>
              {r.customer_email && (
                <span className="inline-flex items-center gap-1">
                  <Mail size={12} /> {r.customer_email}
                </span>
              )}
              {r.order_reference && (
                <span className="inline-flex items-center gap-1 font-mono">
                  <Hash size={12} /> {r.order_reference}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} />
                {new Date(r.created_at).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}

        {filteredReviews.length === 0 && (
          <div className="bg-white rounded-xl border border-[#E8E5DF] px-6 py-12 text-center text-[#7A7069] text-sm">
            {reviews.length === 0
              ? 'No reviews yet. Reviews appear here after customers submit them from their delivered orders.'
              : 'No reviews match your current search or filter.'}
          </div>
        )}
      </div>
    </div>
  )
}
