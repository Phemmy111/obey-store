import type { Metadata } from 'next'
import TemplateHeader from '@/components/templates/TemplateHeader'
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
  const { getThemeSettings } = await import('@/lib/site-settings')
  const { getRadiusPx } = await import('@/lib/theme-presets')
  const [categories, basePath, theme] = await Promise.all([
    getCategories().catch(() => []),
    getCurrentStoreBasePath(),
    getThemeSettings(store.id),
  ])
  const navCategories = categories.map((c: any) => ({ name: c.name, slug: c.slug }))

  return (
    <div
      data-theme-layout={theme.layoutId}
      data-theme-font={theme.fontStyle}
      data-theme-radius={theme.radiusStyle}
      style={
        {
          '--color-store-primary': theme.primaryColor || store.primary_color || '#E85D75',
          '--color-store-accent': theme.accentColor,
          '--color-store-bg': theme.backgroundColor,
          '--color-store-surface': theme.surfaceColor,
          '--color-store-text': theme.textColor,
          '--color-store-dark': theme.darkBgColor,
          '--store-radius': getRadiusPx(theme.radiusStyle),
          backgroundColor: theme.backgroundColor,
          color: theme.textColor,
        } as React.CSSProperties
      }
      className="flex flex-col min-h-screen store-themed"
    >
      <TemplateHeader
        layoutId={theme.layoutId}
        storeName={store.name}
        logoUrl={store.logo_url}
        primaryColor={theme.primaryColor || store.primary_color || '#E85D75'}
        accentColor={theme.accentColor}
        backgroundColor={theme.backgroundColor}
        surfaceColor={theme.surfaceColor}
        textColor={theme.textColor}
        darkBgColor={theme.darkBgColor}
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
