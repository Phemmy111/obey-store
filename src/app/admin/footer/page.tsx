import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentAdminStore } from '@/lib/current-store'
import { getFooterSettings } from '@/lib/site-settings'
import FooterSettingsClient from '@/components/admin/FooterSettingsClient'

export const dynamic = 'force-dynamic'

export default async function AdminFooterPage() {
  const store = await getCurrentAdminStore()
  if (!store) redirect('/onboarding')

  const footerSettings = await getFooterSettings(store.id)

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A1F26]">Footer</h1>
          <p className="text-sm text-[#7A7069] mt-1">
            Control your storefront footer bio, copyright text, and social/WhatsApp links.
          </p>
        </div>
        <Link
          href="/admin/settings"
          className="text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-lg border border-gray-300 text-[#1A1F26] hover:bg-gray-50 transition-colors"
        >
          Edit Contact Info &amp; Socials →
        </Link>
      </div>

      <FooterSettingsClient
        initialSettings={footerSettings}
        storeName={store.name}
        storeTagline={store.tagline || ''}
      />
    </div>
  )
}
