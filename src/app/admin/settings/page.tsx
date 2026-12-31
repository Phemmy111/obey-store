import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getSiteContactSettings, getDeliveryRates, getBankDetails } from '@/lib/site-settings'
import { getCurrentAdminStore } from '@/lib/current-store'
import { StoreBrandingClient } from '@/components/admin/StoreBrandingClient'
import { SiteSettingsClient } from '@/components/admin/SiteSettingsClient'
import { DeliveryRatesClient } from '@/components/admin/DeliveryRatesClient'
import { BankDetailsClient } from '@/components/admin/BankDetailsClient'

export const dynamic = 'force-dynamic'

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site'

export default async function AdminSettingsPage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const [initialSettings, initialRates, initialBankDetails] = await Promise.all([
    getSiteContactSettings(store.id),
    getDeliveryRates(store.id),
    getBankDetails(store.id),
  ])

  return (
    <div className="p-4 sm:p-6 md:p-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
          Store &amp; Brand Settings
        </h1>
        <p className="text-sm text-[#7A7069] mt-1.5">
          Manage your live store URL, logo, brand colors, hero banners, social links, delivery rates, and bank transfer details.
        </p>
      </div>

      <StoreBrandingClient
        rootDomain={ROOT_DOMAIN}
        initialStore={{
          name: store.name,
          slug: store.slug,
          tagline: store.tagline || '',
          logoUrl: store.logo_url || '',
          primaryColor: store.primary_color || '#111827',
          whatsappNumber: store.whatsapp_number || '',
          email: store.email || '',
        }}
      />

      {/* Quick link to Hero Sliders */}
      <div className="max-w-3xl mb-10 bg-white border border-[#E8E5DF] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0D0D0D]">Hero Banner &amp; Sliders</h2>
          <p className="text-xs text-[#7A7069] mt-0.5">
            Upload, edit, and reorder the full-width hero slides displayed at the top of your homepage.
          </p>
        </div>
        <Link
          href="/admin/media-sliders"
          className="inline-flex items-center justify-center bg-[#0D0D0D] hover:bg-[#1A1F26] text-white px-5 py-2.5 rounded-md font-bold text-xs whitespace-nowrap transition-colors"
        >
          Manage Hero Sliders →
        </Link>
      </div>

      <SiteSettingsClient initialSettings={initialSettings} />
      <DeliveryRatesClient initialRates={initialRates} />
      <BankDetailsClient initialDetails={initialBankDetails} />
    </div>
  )
}
