import { redirect } from 'next/navigation'
import { getCurrentAdminStore } from '@/lib/current-store'
import { getThemeSettings } from '@/lib/site-settings'
import ThemeCustomizerClient from '@/components/admin/ThemeCustomizerClient'

export const dynamic = 'force-dynamic'

export default async function AdminThemePage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const theme = await getThemeSettings(store.id)

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1F26]">
          Appearance &amp; Themes
        </h1>
        <p className="text-sm text-[#7A7069] mt-1">
          Choose a layout template and colour palette, or customize every colour to match your brand.
        </p>
      </div>

      <ThemeCustomizerClient initialTheme={theme} storeName={store.name} />
    </div>
  )
}
