'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Heart, Home, Menu, Search, ShoppingBag, Store, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Show, UserButton } from '@clerk/nextjs'
import { useCartStore } from '@/store/cart'
import Header from '@/components/layout/Header'
import type { TemplateHeaderProps } from './types'

function useCartCount() {
  const { items, setIsOpen } = useCartStore()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const count = mounted ? items.reduce((t, i) => t + i.quantity, 0) : 0
  return { count, openCart: () => setIsOpen(true) }
}

function LogoBadge({
  storeName,
  logoUrl,
  primaryColor,
  size = 36,
}: {
  storeName: string
  logoUrl?: string | null
  primaryColor: string
  size?: number
}) {
  if (logoUrl) {
    return (
      <div
        className="relative flex-shrink-0 rounded-full overflow-hidden border border-black/10"
        style={{ width: size, height: size }}
      >
        <Image src={logoUrl} alt={storeName} fill className="object-cover" priority />
      </div>
    )
  }
  return (
    <div
      className="flex-shrink-0 rounded-full flex items-center justify-center font-bold text-white"
      style={{ width: size, height: size, backgroundColor: primaryColor, fontSize: size * 0.42 }}
    >
      {storeName.charAt(0).toUpperCase()}
    </div>
  )
}

/* ── Modern Minimal Header: left-aligned crisp bar + pill Cart(N) button ── */
function MinimalHeader(props: TemplateHeaderProps) {
  const { storeName, logoUrl, primaryColor, backgroundColor, textColor, categories, basePath } = props
  const { count, openCart } = useCartCount()
  const [mobileOpen, setMobileOpen] = useState(false)
  const homeHref = basePath || '/'
  const navLinks = [
    { href: `${basePath}/shop`, label: 'Shop' },
    ...categories.slice(0, 4).map((c) => ({ href: `${basePath}/shop/category/${c.slug}`, label: c.name })),
  ]

  return (
    <header
      className="sticky top-0 inset-x-0 z-50 border-b border-black/10 backdrop-blur-md"
      style={{ backgroundColor: `${backgroundColor}E6`, color: textColor }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href={homeHref} className="flex items-center gap-2.5 flex-shrink-0">
            <LogoBadge storeName={storeName} logoUrl={logoUrl} primaryColor={primaryColor} size={32} />
            <span className="font-semibold text-base tracking-tight">{storeName}</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium opacity-75 hover:opacity-100 hover:underline underline-offset-4 transition-opacity"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Show when="signed-in">
            <Link href={`${basePath}/wishlist`} aria-label="Saved" className="hidden sm:flex p-2 rounded-full hover:bg-black/5">
              <Heart size={18} />
            </Link>
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Link href="/sign-in" aria-label="Sign in" className="hidden sm:flex p-2 rounded-full hover:bg-black/5">
              <User size={18} />
            </Link>
          </Show>
          <button
            onClick={openCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white transition-transform active:scale-95"
            style={{ backgroundColor: primaryColor }}
          >
            <ShoppingBag size={14} />
            <span>Cart ({count})</span>
          </button>
          <button onClick={() => setMobileOpen((o) => !o)} className="md:hidden p-2" aria-label="Menu">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-black/10 px-5 py-4 flex flex-col gap-3" style={{ backgroundColor }}>
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="text-sm font-medium py-1">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}

/* ── Streetwear Header: top ticker + bold bar + floating bottom mobile dock ── */
function StreetwearHeader(props: TemplateHeaderProps) {
  const { storeName, logoUrl, primaryColor, accentColor, darkBgColor, categories, basePath } = props
  const { count, openCart } = useCartCount()
  const homeHref = basePath || '/'
  const navLinks = [
    { href: `${basePath}/shop`, label: 'ALL DROPS' },
    ...categories.slice(0, 4).map((c) => ({
      href: `${basePath}/shop/category/${c.slug}`,
      label: c.name.toUpperCase(),
    })),
  ]

  return (
    <>
      <header className="sticky top-0 inset-x-0 z-50 text-white" style={{ backgroundColor: darkBgColor }}>
        {/* Top strip */}
        <div
          className="text-[10px] font-bold uppercase tracking-[0.22em] text-center py-1.5 px-4 text-white"
          style={{ backgroundColor: primaryColor }}
        >
          NEW ARRIVALS LIVE NOW · FAST NATIONWIDE DELIVERY · {storeName.toUpperCase()}
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 border-b border-white/10">
          <Link href={homeHref} className="flex items-center gap-2.5 flex-shrink-0">
            <LogoBadge storeName={storeName} logoUrl={logoUrl} primaryColor={primaryColor} size={34} />
            <span className="font-black text-lg uppercase tracking-tighter">{storeName}</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-xs font-black tracking-widest text-white/85 hover:text-white transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href={`${basePath}/wishlist`} aria-label="Saved" className="hidden md:flex p-2 border border-white/20 hover:border-white/50 transition-colors">
              <Heart size={16} />
            </Link>
            <button
              onClick={openCart}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider text-black transition-opacity hover:opacity-90"
              style={{ backgroundColor: accentColor }}
            >
              <ShoppingBag size={15} />
              <span>BAG [{count}]</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating bottom mobile dock */}
      <nav
        className="md:hidden fixed bottom-3 inset-x-3 z-50 rounded-2xl shadow-2xl border border-white/15 px-3 py-2 flex items-center justify-around text-white"
        style={{ backgroundColor: darkBgColor }}
      >
        <Link href={homeHref} className="flex flex-col items-center gap-0.5 text-[10px] font-bold uppercase opacity-90">
          <Home size={18} /> Home
        </Link>
        <Link href={`${basePath}/shop`} className="flex flex-col items-center gap-0.5 text-[10px] font-bold uppercase opacity-90">
          <Store size={18} /> Shop
        </Link>
        <Link href={`${basePath}/wishlist`} className="flex flex-col items-center gap-0.5 text-[10px] font-bold uppercase opacity-90">
          <Heart size={18} /> Saved
        </Link>
        <button onClick={openCart} className="flex flex-col items-center gap-0.5 text-[10px] font-bold uppercase" style={{ color: accentColor }}>
          <ShoppingBag size={18} /> Bag ({count})
        </button>
      </nav>
    </>
  )
}

/* ── Soft Boutique Header: centered logo with split navigation left & right ── */
function BoutiqueHeader(props: TemplateHeaderProps) {
  const { storeName, logoUrl, primaryColor, surfaceColor, textColor, categories, basePath } = props
  const { count, openCart } = useCartCount()
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const router = useRouter()
  const homeHref = basePath || '/'

  const leftLinks = categories.slice(0, 2).map((c) => ({
    href: `${basePath}/shop/category/${c.slug}`,
    label: c.name,
  }))
  const rightLinks = [
    { href: `${basePath}/shop`, label: 'All Items' },
    ...categories.slice(2, 3).map((c) => ({
      href: `${basePath}/shop/category/${c.slug}`,
      label: c.name,
    })),
  ]

  return (
    <header
      className="sticky top-0 inset-x-0 z-50 border-b border-black/5 shadow-sm"
      style={{ backgroundColor: surfaceColor, color: textColor }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 grid grid-cols-3 items-center gap-4">
        {/* Left nav */}
        <nav className="hidden md:flex items-center gap-5">
          {leftLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-xs font-semibold uppercase tracking-widest opacity-75 hover:opacity-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="md:hidden">
          <Link href={`${basePath}/shop`} className="text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full bg-black/5">
            Shop
          </Link>
        </div>

        {/* Centered Logo */}
        <Link href={homeHref} className="flex flex-col items-center justify-center gap-1">
          <LogoBadge storeName={storeName} logoUrl={logoUrl} primaryColor={primaryColor} size={36} />
          <span className="font-display text-sm font-bold leading-none whitespace-nowrap">{storeName}</span>
        </Link>

        {/* Right nav + actions */}
        <div className="flex items-center justify-end gap-2">
          <nav className="hidden lg:flex items-center gap-5 mr-2">
            {rightLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-xs font-semibold uppercase tracking-widest opacity-75 hover:opacity-100">
                {l.label}
              </Link>
            ))}
          </nav>

          {searchOpen ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (q.trim()) router.push(`${basePath}/shop?q=${encodeURIComponent(q.trim())}`)
                setSearchOpen(false)
              }}
              className="hidden sm:flex items-center rounded-full px-3 py-1 bg-black/5"
            >
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search..."
                className="bg-transparent outline-none text-xs w-28"
              />
              <button type="button" onClick={() => setSearchOpen(false)}>
                <X size={14} />
              </button>
            </form>
          ) : (
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="hidden sm:flex p-2 rounded-full bg-black/5 hover:bg-black/10">
              <Search size={16} />
            </button>
          )}

          <Link href={`${basePath}/wishlist`} aria-label="Saved" className="p-2 rounded-full bg-black/5 hover:bg-black/10">
            <Heart size={16} />
          </Link>
          <button
            onClick={openCart}
            aria-label="Bag"
            className="relative p-2 rounded-full text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <ShoppingBag size={16} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

export default function TemplateHeader(props: TemplateHeaderProps) {
  if (props.layoutId === 'minimal') return <MinimalHeader {...props} />
  if (props.layoutId === 'streetwear') return <StreetwearHeader {...props} />
  if (props.layoutId === 'boutique') return <BoutiqueHeader {...props} />
  // 'editorial' and 'luxury-dark' use the signature editorial overlay Header
  return (
    <Header
      storeName={props.storeName}
      logoUrl={props.logoUrl}
      primaryColor={props.primaryColor}
      categories={props.categories}
      basePath={props.basePath}
    />
  )
}
