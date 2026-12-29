import { redirect } from 'next/navigation'
import { getCurrentAdminStore } from '@/lib/current-store'
import { getHeroSettings, getThemeSettings } from '@/lib/site-settings'
import { getAllSlidersConfig, getCategories, getProducts } from '@/lib/supabase/storefront'
import ThemeCustomizerClient from '@/components/admin/ThemeCustomizerClient'

export const dynamic = 'force-dynamic'

export default async function AdminThemePage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const [theme, heroSettings, storeCategories, allSliders, allProducts] = await Promise.all([
    getThemeSettings(store.id),
    getHeroSettings(store.id).catch(() => ({} as any)),
    getCategories().catch(() => []),
    getAllSlidersConfig().catch(() => []),
    getProducts().catch(() => []),
  ])

  const getCatMedia = (slug: string) => {
    const customSlider = (allSliders as any[]).find(
      (s: any) =>
        s.targetPage === `/shop/category/${slug}` || s.targetPage === `home-cat-${slug}`
    )
    if (customSlider?.media?.length > 0) {
      return customSlider.media[0].url || ''
    }
    return ''
  }

  const previewCategories = (storeCategories as any[]).slice(0, 6).map((cat: any) => ({
    name: String(cat.name || 'Category'),
    slug: String(cat.slug || 'category'),
    description: String(cat.description || `Explore ${cat.name}`),
    mediaUrl: getCatMedia(cat.slug),
  }))

  const previewProducts = (allProducts as any[]).slice(0, 8).map((p: any) => {
    const primaryImg =
      p.product_images?.find((x: any) => x.is_primary)?.url ||
      p.product_images?.[0]?.url ||
      ''
    return {
      id: String(p.id),
      name: String(p.name || 'Product'),
      priceKobo: Number(p.price_kobo || 0),
      categoryName: String(p.categories?.name || ''),
      imageUrl: String(primaryImg),
    }
  })

  return (
    <div className="p-3 sm:p-6 md:p-10 max-w-6xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1F26]">
          Appearance &amp; Themes
        </h1>
        <p className="text-sm text-[#7A7069] mt-1">
          Choose a layout template and colour palette, or customize every colour to match your brand.
        </p>
      </div>

      <ThemeCustomizerClient
        initialTheme={theme}
        storeName={store.name}
        storeTagline={store.tagline || ''}
        storeLogoUrl={store.logo_url || ''}
        heroSettings={heroSettings}
        previewCategories={previewCategories}
        previewProducts={previewProducts}
      />
    </div>
  )
}
