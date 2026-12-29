import Link from 'next/link'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.com'

export default function ObeyStoreLanding() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight">
            Obey <span className="text-[#C89B3C]">Store</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="text-sm font-medium text-neutral-700 hover:text-neutral-900 px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="text-sm font-medium bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Create Your Store
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#9A7420] bg-[#C89B3C]/10 border border-[#C89B3C]/30 rounded-full px-4 py-1.5 mb-6">
          No-Code Business Storefronts
        </span>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl mx-auto leading-[1.1]">
          Launch your business website in minutes.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-neutral-600 max-w-2xl mx-auto">
          Sign up, enter your business details, pick a proven storefront template,
          and go live on your own subdomain — zero coding required.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/sign-up"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors"
          >
            Start Building Free
          </Link>
          <a
            href="#how-it-works"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:border-neutral-900 transition-colors"
          >
            See How It Works
          </a>
        </div>

        <p className="mt-6 text-xs text-neutral-500">
          Your store URL:{' '}
          <span className="font-mono text-neutral-800 bg-white border border-neutral-200 rounded px-2 py-1">
            yourbusiness.{ROOT_DOMAIN}
          </span>
        </p>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="max-w-6xl mx-auto px-6 py-16 border-t border-neutral-200"
      >
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold">
            From sign-up to live store in 3 steps
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Built for business owners who want to sell online without hiring a developer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Create your account',
              desc: 'Sign up securely and pick your store name and subdomain.',
            },
            {
              step: '02',
              title: 'Add your business info',
              desc: 'Upload your logo, brand color, WhatsApp number, and products from your dashboard.',
            },
            {
              step: '03',
              title: 'Share your live link',
              desc: 'Customers browse, add to cart, and place orders directly from your storefront.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-neutral-200 rounded-2xl p-6"
            >
              <span className="text-xs font-bold text-[#C89B3C]">{item.step}</span>
              <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-neutral-200">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">
              See what your store will look like
            </h2>
            <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
              Every Obey Store launches with a clean, mobile-first e-commerce
              design built to convert visitors into paying customers.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-neutral-800">
              <li>✓ Full Owner Dashboard (products, categories, orders, customers)</li>
              <li>✓ Hero media sliders, discounts, reviews &amp; delivery rates</li>
              <li>✓ Instant subdomain on {ROOT_DOMAIN}</li>
              <li>✓ Bank transfer &amp; WhatsApp-ready checkout flow</li>
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-up"
                className="inline-block px-6 py-3 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors"
              >
                Launch Your Store
              </Link>
              <a
                href="https://bhetthy-collection.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:border-neutral-900 transition-colors"
              >
                View Live Example ↗
              </a>
            </div>
          </div>

          <div className="bg-neutral-900 text-white rounded-2xl p-8 border border-neutral-800 shadow-lg">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-neutral-400 font-mono truncate">
                https://yourshop.{ROOT_DOMAIN}
              </span>
            </div>
            <div className="space-y-4">
              <div className="h-32 rounded-xl bg-gradient-to-br from-[#C89B3C]/30 to-neutral-800 flex items-end p-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#E5C77A]">
                    Featured Collection
                  </p>
                  <p className="text-lg font-semibold">Your Business Name</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 rounded-lg bg-neutral-800 border border-neutral-700" />
                <div className="h-20 rounded-lg bg-neutral-800 border border-neutral-700" />
                <div className="h-20 rounded-lg bg-neutral-800 border border-neutral-700" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Obey Store. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="hover:text-neutral-900">
              Sign In
            </Link>
            <Link href="/sign-up" className="hover:text-neutral-900">
              Create Store
            </Link>
            <Link href="/super-admin" prefetch={false} className="hover:text-neutral-900">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
