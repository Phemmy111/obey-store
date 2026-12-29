import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { CartSync } from '@/components/cart/CartSync'
import { getCurrentStorefront } from '@/lib/current-store'

export async function generateMetadata(): Promise<Metadata> {
  const store = await getCurrentStorefront()
  if (!store) {
    return {
      title: 'Obey Store — Launch your business website in minutes',
      description:
        'Create a no-code online storefront for your business on your own subdomain.',
    }
  }
  return {
    title: store.name,
    description: store.tagline || `Shop ${store.name} online.`,
  }
}

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const store = await getCurrentStorefront()

  // Root domain renders the Obey Store SaaS landing page without storefront chrome
  if (!store) {
    return <>{children}</>
  }

  return (
    <div
      style={
        {
          '--color-store-primary': store.primary_color || '#111827',
        } as React.CSSProperties
      }
      className="flex flex-col min-h-screen"
    >
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <CartSync />
    </div>
  )
}
