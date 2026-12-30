import { redirect } from 'next/navigation'
import { auth, currentUser } from '@clerk/nextjs/server'
import { SignOutButton, UserButton } from '@clerk/nextjs'
import { LogOut } from 'lucide-react'
import Link from 'next/link'
import { getCurrentAdminStore } from '@/lib/current-store'

import { getStoreUrl, getStoreDisplayHost } from '@/lib/store-url'
import AdminMobileNav from '@/components/admin/AdminMobileNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = await auth()

  if (!userId) {
    redirect('/sign-in?redirect_url=/admin')
  }

  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() || ''

  if (!email) redirect('/')

  const store = await getCurrentAdminStore()
  if (!store) {
    redirect('/onboarding')
  }

  const liveStoreUrl = getStoreUrl(store.slug)
  const storeDisplayHost = getStoreDisplayHost(store.slug)

  return (
    <div className="h-screen bg-[var(--color-background)] flex overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-shrink-0 w-64 flex-col bg-black text-white h-full overflow-y-auto">
        <div className="px-6 py-5 border-b border-white/10 shrink-0">
          <Link href="/admin">
            <span className="font-display text-lg font-bold text-[var(--color-gold)]">
              {store.name}
            </span>
          </Link>
          <p className="text-xs text-white/40 mt-0.5 truncate">{email}</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {[
            { href: '/admin', label: '📊 Overview' },
            { href: '/admin/products', label: '💎 Products' },
            { href: '/admin/categories', label: '🗂 Categories' },
            { href: '/admin/orders', label: '📦 Orders' },
            { href: '/admin/hero', label: '✨ Hero Section' },
            { href: '/admin/theme', label: '🎨 Appearance & Themes' },
            { href: '/admin/media-sliders', label: '🖼 Media Sliders' },
            { href: '/admin/footer', label: '📄 Footer' },
            { href: '/admin/customers', label: '👤 Customers' },
            { href: '/admin/reviews', label: '⭐ Reviews' },
            { href: '/admin/discounts', label: '🏷 Discounts' },
            { href: '/admin/delivery', label: '🚚 Delivery' },
            { href: '/admin/transactions', label: '💳 Transactions' },
            { href: '/admin/admins', label: '🔐 Admins' },
            { href: '/admin/settings', label: '🎨 Branding & Settings' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-6 py-4 border-t border-white/10 shrink-0 space-y-2">
          <a
            href={liveStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs text-[var(--color-gold)] hover:underline truncate"
          >
            ↗ {storeDisplayHost}
          </a>
          <Link
            href="/"
            className="block text-xs text-white/40 hover:text-white/70 transition-colors"
          >
            ← Obey Store Home
          </Link>
          <SignOutButton redirectUrl="/">
            <button
              type="button"
              className="w-full flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors pt-1 cursor-pointer"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </SignOutButton>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="bg-white border-b border-[var(--color-border)] px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <AdminMobileNav
              email={email}
              storeName={store.name}
              liveStoreUrl={liveStoreUrl}
              storeDomain={storeDisplayHost}
            />
            <span className="text-sm text-[var(--color-muted)] font-medium">Admin Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <UserButton />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
