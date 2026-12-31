import type { Metadata } from 'next'
import TemplateHeader from '@/components/templates/TemplateHeader'
import Footer from '@/components/layout/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { StoreBasePathProvider } from '@/components/layout/StoreLink'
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
  const iconUrl = store.logo_url || '/obey-store-logo.jpg'
  return {
    title: store.name,
    description: store.tagline || `Shop ${store.name} online.`,
    icons: {
      icon: iconUrl,
      apple: iconUrl,
    },
    openGraph: {
      title: store.name,
      description: store.tagline || `Shop ${store.name} online.`,
      images: [{ url: iconUrl, alt: store.name }],
    },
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
  const { getThemeSettings, getSiteContactSettings } = await import('@/lib/site-settings')
  const { getRadiusPx } = await import('@/lib/theme-presets')
  const { getObeyBusinessSettings } = await import('@/lib/obey-business')
  const { ObeyChatWidget } = await import('@/components/layout/ObeyChatWidget')
  const [categories, basePath, theme, contact, obeyBusiness] = await Promise.all([
    getCategories().catch(() => []),
    getCurrentStoreBasePath(),
    getThemeSettings(store.id),
    getSiteContactSettings(store.id),
    getObeyBusinessSettings(store.id).catch(() => null),
  ])
  const navCategories = categories.map((c: any) => ({ name: c.name, slug: c.slug }))
  const resolvedPrimary = theme.primaryColor || store.primary_color || '#1E293B'

  return (
    <div
      data-theme-layout={theme.layoutId}
      data-theme-font={theme.fontStyle}
      data-theme-radius={theme.radiusStyle}
      style={
        {
          '--color-store-primary': resolvedPrimary,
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
      <StoreBasePathProvider basePath={basePath}>
        <TemplateHeader
          layoutId={theme.layoutId}
          storeName={store.name}
          logoUrl={store.logo_url}
          primaryColor={resolvedPrimary}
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
        <CartDrawer basePath={basePath} />
        <CartSync />
        {obeyBusiness?.connected && obeyBusiness.showChatWidget && (
          <ObeyChatWidget
            agentName={obeyBusiness.agentName}
            welcomeMessage={obeyBusiness.welcomeMessage}
            chatWidgetUrl={obeyBusiness.chatWidgetUrl}
            whatsappNumber={store.whatsapp_number || contact.whatsappNumber}
            storeName={store.name}
            storeSlug={store.slug}
            primaryColor={resolvedPrimary}
          />
        )}
      </StoreBasePathProvider>
    </div>
  )
}
