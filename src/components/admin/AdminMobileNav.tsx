'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LogOut, Menu, X } from 'lucide-react'
import { SignOutButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'

export default function AdminMobileNav({
  email,
  storeName,
  liveStoreUrl,
  storeDomain,
}: {
  email: string
  storeName: string
  liveStoreUrl: string
  storeDomain: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const navItems = [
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
    { href: '/admin/ai-agent', label: '🤖 AI Agent' },
    { href: '/admin/settings', label: '🎨 Branding & Settings' },
  ]

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="md:hidden p-2 -ml-2 text-gray-600 hover:text-black">
        <Menu size={24} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
          <aside className="relative flex w-64 flex-col bg-black text-white h-full overflow-y-auto">
            <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-white/70 hover:text-white p-1">
              <X size={20} />
            </button>
            <div className="px-6 py-5 border-b border-white/10 shrink-0">
              <Link href="/admin" onClick={() => setIsOpen(false)}>
                <span className="font-display text-lg font-bold text-[#B8882C]">
                  {storeName}
                </span>
              </Link>
              <p className="text-xs text-white/40 mt-0.5 truncate">{email}</p>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-[#B8882C]/20 text-[#B8882C]' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="px-6 py-4 border-t border-white/10 shrink-0 space-y-2">
              <a
                href={liveStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-[#B8882C] hover:underline truncate"
              >
                ↗ {storeDomain}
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
                  onClick={() => setIsOpen(false)}
                  className="w-full flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors pt-1 cursor-pointer"
                >
                  <LogOut size={13} /> Sign Out
                </button>
              </SignOutButton>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
