import Link from 'next/link'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site'

export default function ObeyStoreLanding() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#141414] overflow-x-hidden selection:bg-[#C89B3C]/20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/obey-store-logo.jpg"
              alt="Obey Store"
              className="w-8 h-8 rounded-lg object-cover shadow-sm"
            />
            <span>
              Obey <span className="gold-shimmer">Store</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <a
              href="#how-it-works"
              className="hidden md:inline-block text-sm font-medium text-neutral-600 hover:text-neutral-900 px-3 py-2 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#preview"
              className="hidden md:inline-block text-sm font-medium text-neutral-600 hover:text-neutral-900 px-3 py-2 transition-colors"
            >
              Preview
            </a>
            <Link
              href="/sign-in"
              className="text-xs sm:text-sm font-medium text-neutral-700 hover:text-neutral-900 px-2.5 sm:px-3 py-2 whitespace-nowrap transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="text-xs sm:text-sm font-medium bg-[#141414] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full hover:bg-neutral-800 hover:shadow-md active:scale-[0.98] transition-all whitespace-nowrap"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero with subtle architectural dot-grid */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d4c9b4_1px,transparent_1px)] [background-size:24px_24px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 pb-12 sm:pb-20 text-center">
          <div className="inline-flex items-center gap-2.5 mb-6 sm:mb-8 animate-[slideUp_0.5s_ease-out_both]">
            <span className="h-px w-6 sm:w-8 bg-[#B88A2E]/60" />
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#8F6A1B]">
              No-Code Business Storefronts
            </span>
            <span className="h-px w-6 sm:w-8 bg-[#B88A2E]/60" />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight text-[#141414] leading-[1.08] max-w-4xl mx-auto animate-[slideUp_0.65s_ease-out_0.08s_both]">
            Your business deserves a{' '}
            <span className="relative inline-block italic font-normal text-[#8F6A1B]">
              timeless
              <svg
                aria-hidden="true"
                viewBox="0 0 220 14"
                fill="none"
                className="absolute -bottom-1 left-0 w-full h-3 text-[#C89B3C]/70"
              >
                <path
                  d="M2 10C48 3 130 1 218 8"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            online store.
          </h1>

          <p className="mt-6 text-sm sm:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed px-1 animate-[slideUp_0.75s_ease-out_0.16s_both]">
            Sign up, add your brand details and products, and launch a clean,
            mobile-ready storefront on your own subdomain — zero coding required.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto animate-[slideUp_0.8s_ease-out_0.24s_both]">
            <Link
              href="/sign-up"
              className="group px-8 py-3.5 rounded-full bg-[#141414] text-white text-sm font-semibold hover:bg-neutral-800 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 transition-all text-center inline-flex items-center justify-center gap-2"
            >
              <span>Start Building Free</span>
              <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
            </Link>
            <a
              href="#how-it-works"
              className="px-8 py-3.5 rounded-full border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:border-neutral-900 hover:-translate-y-0.5 transition-all text-center"
            >
              See How It Works
            </a>
          </div>

          <div className="mt-8 sm:mt-10 inline-flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-500 animate-[slideUp_0.85s_ease-out_0.32s_both]">
            <span>Your store URL:</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-neutral-800 bg-white border border-neutral-200 rounded-full px-3.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] break-all">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              yourbusiness.{ROOT_DOMAIN}
            </span>
          </div>
        </div>
      </section>

      {/* Classic Highlights Strip */}
      <section className="border-y border-neutral-200/80 bg-white/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8 text-center">
          <div>
            <p className="font-display text-lg sm:text-xl font-bold text-[#141414]">
              5 Minutes
            </p>
            <p className="mt-0.5 text-xs text-neutral-500 uppercase tracking-wider">
              From sign-up to live storefront
            </p>
          </div>
          <div className="sm:border-x sm:border-neutral-200">
            <p className="font-display text-lg sm:text-xl font-bold text-[#141414]">
              Mobile-First
            </p>
            <p className="mt-0.5 text-xs text-neutral-500 uppercase tracking-wider">
              Built for phones &amp; desktops
            </p>
          </div>
          <div>
            <p className="font-display text-lg sm:text-xl font-bold text-[#141414]">
              WhatsApp-Ready
            </p>
            <p className="mt-0.5 text-xs text-neutral-500 uppercase tracking-wider">
              Bank transfer &amp; direct orders
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24"
      >
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8F6A1B] mb-2">
            Simple Process
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
            From sign-up to live store in 3 steps
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 max-w-xl mx-auto">
            Designed for business owners who want an elevated online presence
            without hiring a developer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[
            {
              step: '01',
              title: 'Create your account',
              desc: 'Sign up securely in seconds and reserve your custom store name and subdomain.',
            },
            {
              step: '02',
              title: 'Add your business info',
              desc: 'Upload your logo, pick your brand color, set your WhatsApp number, and add products from your dashboard.',
            },
            {
              step: '03',
              title: 'Share your live link',
              desc: 'Customers browse your catalog, add items to cart, and place orders directly from your storefront.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-8 transition-all hover:border-[#B88A2E]/50 hover:shadow-sm"
            >
              <span className="font-display text-2xl font-bold text-[#B88A2E]/80">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold text-[#141414]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Preview & Features */}
      <section
        id="preview"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24 border-t border-neutral-200/80"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8F6A1B] mb-2">
              Storefront Template
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Crafted to look classic on every screen
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
              Every Obey Store launches with a proven, editorial e-commerce
              layout engineered to showcase your products cleanly and convert
              visitors into paying customers.
            </p>

            <ul className="mt-6 sm:mt-8 space-y-3.5 text-sm text-neutral-800">
              {[
                'Full Owner Dashboard — products, categories, orders & customers',
                'Hero media sliders, discount codes, reviews & delivery rates',
                `Instant custom subdomain on ${ROOT_DOMAIN}`,
                'Bank transfer & WhatsApp-ready checkout experience',
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B88A2E]/15 text-[#8F6A1B] text-xs font-bold">
                    ✓
                  </span>
                  <span className="leading-relaxed">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/sign-up"
                className="px-7 py-3.5 rounded-full bg-[#141414] text-white text-sm font-semibold hover:bg-neutral-800 transition-colors text-center"
              >
                Launch Your Store
              </Link>
              <a
                href="https://bhetthy-collection.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-full border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:border-neutral-900 transition-colors text-center"
              >
                View Live Example ↗
              </a>
            </div>
          </div>

          {/* Realistic Storefront Browser Mockup */}
          <div className="bg-[#141414] text-white rounded-2xl p-3 sm:p-5 border border-neutral-800 shadow-2xl hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.28)] transition-shadow duration-500">
            {/* Browser Chrome */}
            <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400/90 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90 shrink-0" />
              <div className="ml-2 flex-1 min-w-0 bg-neutral-900 border border-neutral-800 rounded-full px-3 py-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <p className="text-[11px] text-neutral-300 font-mono truncate">
                  https://bhetthy.{ROOT_DOMAIN}
                </p>
              </div>
            </div>

            {/* Live Storefront Inner Viewport */}
            <div className="mt-3 rounded-xl overflow-hidden bg-[#FAF8F5] text-[#1A1F26] shadow-inner">
              {/* Store Navbar */}
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-white border-b border-neutral-200/80">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src="/brand/logo.jpg"
                    alt="Bhetthy Collection"
                    className="h-6 w-6 rounded-full object-cover border border-[#D4AF37]/50 shrink-0"
                  />
                  <span className="font-display text-xs sm:text-sm font-bold tracking-tight truncate">
                    Bhetthy Collection
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-wider text-neutral-600 shrink-0">
                  <span className="hidden sm:inline hover:text-neutral-900 transition-colors">Shop</span>
                  <span className="hidden sm:inline hover:text-neutral-900 transition-colors">Categories</span>
                  <span className="bg-[#1A1F26] text-white px-2.5 py-1 rounded-full text-[9px] font-semibold">
                    Cart (2)
                  </span>
                </div>
              </div>

              {/* Store Hero Banner */}
              <div className="relative h-36 sm:h-44 overflow-hidden group">
                <img
                  src="/brand/banner.jpg"
                  alt="Featured collection banner"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />
                <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5 text-white">
                  <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#E5C77A] font-semibold">
                    New Season 2026
                  </p>
                  <p className="mt-0.5 font-display text-lg sm:text-2xl font-bold leading-tight">
                    Chic, Unique &amp; Timeless
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 bg-white text-[#1A1F26] px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider">
                      Shop Now →
                    </span>
                  </div>
                </div>
              </div>

              {/* Store Product Grid */}
              <div className="p-3 sm:p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#1A1F26]">
                    Featured Arrivals
                  </p>
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#8F6A1B] font-semibold">
                    View All →
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[
                    {
                      src: '/preview/dress.jpg',
                      badge: 'New Arrival',
                      title: 'Silk Midi Dress',
                      price: '₦45,000',
                    },
                    {
                      src: '/preview/bag.jpg',
                      badge: 'Best Seller',
                      title: 'Leather Tote',
                      price: '₦68,000',
                    },
                    {
                      src: '/preview/heels.jpg',
                      badge: 'Limited',
                      title: 'Strappy Heels',
                      price: '₦38,500',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="group rounded-lg bg-white border border-neutral-200/80 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-[#FAF8F5]">
                        <img
                          src={item.src}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-1.5 left-1.5 bg-white/95 backdrop-blur-sm text-[#1A1F26] text-[7px] sm:text-[8px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full shadow-sm">
                          {item.badge}
                        </span>
                      </div>
                      <div className="p-1.5 sm:p-2">
                        <p className="text-[9px] sm:text-[10px] font-semibold text-[#1A1F26] truncate">
                          {item.title}
                        </p>
                        <p className="text-[9px] sm:text-[10px] text-[#8F6A1B] font-bold mt-0.5">
                          {item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Editorial CTA Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <div className="bg-[#141414] text-white rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-center border border-neutral-800">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C77A] mb-3">
            Start Today
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight max-w-2xl mx-auto">
            Ready to open your doors online?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-400 max-w-lg mx-auto">
            Create your free store in minutes and share a link your customers
            will love browsing on any device.
          </p>
          <div className="mt-8">
            <Link
              href="/sign-up"
              className="inline-block w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#C89B3C] text-[#141414] text-sm font-semibold hover:bg-[#d6ac4f] transition-colors"
            >
              Create Your Free Store
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200/80 py-8 bg-white/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[#141414]">
              Obey <span className="text-[#B88A2E]">Store</span>
            </span>
            <span className="text-neutral-300">|</span>
            <p>© {new Date().getFullYear()} All rights reserved.</p>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/sign-in" className="hover:text-neutral-900 transition-colors">
              Sign In
            </Link>
            <Link href="/sign-up" className="hover:text-neutral-900 transition-colors">
              Create Store
            </Link>
            <Link
              href="/super-admin"
              prefetch={false}
              className="hover:text-neutral-900 transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
