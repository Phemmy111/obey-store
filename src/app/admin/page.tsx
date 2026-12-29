import { redirect } from 'next/navigation'
import Link from 'next/link'
import { query } from '@/lib/db'
import { formatPrice } from '@/lib/utils'
import { getCurrentAdminStore } from '@/lib/current-store'

export const dynamic = 'force-dynamic'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.com'

export default async function AdminOverviewPage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const [products, orders] = await Promise.all([
    query<{ id: string; stock_quantity: number | null }>(
      'SELECT id, stock_quantity FROM products WHERE store_id = $1',
      [store.id]
    ),
    query<{ total_amount_kobo: number; status: string; created_at: string }>(
      'SELECT total_amount_kobo, status, created_at FROM orders WHERE store_id = $1',
      [store.id]
    ),
  ])

  const totalProducts = products?.length || 0
  const lowStock = products?.filter((p) => (p.stock_quantity || 0) <= 5).length || 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let todaysRevenue = 0
  let ordersToday = 0

  if (orders) {
    orders.forEach((order) => {
      const orderDate = new Date(order.created_at)
      if (orderDate >= today) {
        ordersToday++
        if (order.status === 'paid' || order.status === 'completed') {
          todaysRevenue += order.total_amount_kobo
        }
      }
    })
  }

  const liveUrl = `https://${store.slug}.${ROOT_DOMAIN}`

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-foreground)]">
          Welcome, {store.name}
        </h1>
        <p className="text-[var(--color-muted)] text-sm mt-1">
          Real-time overview and quick setup for your storefront.
        </p>
      </div>

      {/* Live Store URL Banner */}
      <div className="bg-[#141414] text-white rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C77A]">
            Your Live Store URL
          </p>
          <p className="font-mono text-sm sm:text-base text-white mt-1 truncate">
            {liveUrl}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/settings"
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
          >
            Edit Brand
          </Link>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#C89B3C] hover:bg-[#d6ac4f] text-[#141414] px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
          >
            Open Store ↗
          </a>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {[
          { label: "Today's Revenue", value: formatPrice(todaysRevenue) },
          { label: 'Orders Today', value: ordersToday.toString() },
          { label: 'Total Products', value: totalProducts.toString() },
          { label: 'Low Stock', value: lowStock.toString() },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl p-4 sm:p-5 border border-[var(--color-border)] shadow-sm"
          >
            <p className="text-xs text-[var(--color-muted)] font-medium">{stat.label}</p>
            <p className="text-xl sm:text-2xl font-bold text-[var(--color-foreground)] mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            href: '/admin/settings',
            title: 'Brand, Logo & Colors',
            desc: 'Edit your name, subdomain, logo, and primary color.',
          },
          {
            href: '/admin/media-sliders',
            title: 'Hero Banner & Sliders',
            desc: 'Customize the main images and headlines on your homepage.',
          },
          {
            href: '/admin/products',
            title: 'Add Products',
            desc: 'Upload photos, prices, sizes, and stock quantities.',
          },
          {
            href: '/admin/categories',
            title: 'Organize Categories',
            desc: 'Group your products into clean shop sections.',
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-white rounded-xl p-5 border border-[var(--color-border)] hover:border-[#B8882C] shadow-sm transition-colors"
          >
            <p className="font-bold text-sm text-[#0D0D0D]">{card.title}</p>
            <p className="text-xs text-[#7A7069] mt-1 leading-relaxed">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
