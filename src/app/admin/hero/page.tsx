import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentAdminStore } from '@/lib/current-store'
import { getHeroSettings } from '@/lib/site-settings'
import HeroSettingsClient from '@/components/admin/HeroSettingsClient'

export const dynamic = 'force-dynamic'

export default async function AdminHeroPage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const heroSettings = await getHeroSettings(store.id)

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A1F26]">Hero Section</h1>
          <p className="text-sm text-[#7A7069] mt-1">
            Customize your storefront&apos;s main headline, buttons, and entrance animation.
          </p>
        </div>
        <Link
          href="/admin/media-sliders"
          className="text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-lg border border-gray-300 text-[#1A1F26] hover:bg-gray-50 transition-colors"
        >
          Manage Background Images →
        </Link>
      </div>

      <HeroSettingsClient
        initialSettings={heroSettings}
        storeName={store.name}
        storeTagline={store.tagline || ''}
      />
    </div>
  )
}
