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

  const { getCategories } = await import('@/lib/supabase/storefront')
  const { getCurrentStoreBasePath } = await import('@/lib/current-store')
  const [categories, basePath] = await Promise.all([
    getCategories().catch(() => []),
    getCurrentStoreBasePath(),
  ])
  const navCategories = categories.map((c: any) => ({ name: c.name, slug: c.slug }))

  return (
    <div
      style={
        {
          '--color-store-primary': store.primary_color || '#111827',
        } as React.CSSProperties
      }
      className="flex flex-col min-h-screen"
    >
      <Header
        storeName={store.name}
        logoUrl={store.logo_url}
        primaryColor={store.primary_color || '#E85D75'}
        categories={navCategories}
        basePath={basePath}
      />
      <main className="flex-1">{children}</main>
      <Footer categories={navCategories} />
      <CartDrawer />
      <CartSync />
    </div>
  )
}
