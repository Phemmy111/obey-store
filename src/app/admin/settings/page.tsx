import { getSiteContactSettings, getDeliveryRates, getBankDetails } from '@/lib/site-settings'
import { SiteSettingsClient } from '@/components/admin/SiteSettingsClient'
import { DeliveryRatesClient } from '@/components/admin/DeliveryRatesClient'
import { BankDetailsClient } from '@/components/admin/BankDetailsClient'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const [initialSettings, initialRates, initialBankDetails] = await Promise.all([
    getSiteContactSettings(),
    getDeliveryRates(),
    getBankDetails(),
  ])

  return (
    <div className="p-6 md:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0D0D0D]">Social, Contact &amp; Delivery Settings</h1>
        <p className="text-[#7A7069] mt-2">
          Manage your brand&apos;s social media links, contact details, delivery rates, and bank transfer account.
        </p>
      </div>
      <SiteSettingsClient initialSettings={initialSettings} />
      <DeliveryRatesClient initialRates={initialRates} />
      <BankDetailsClient initialDetails={initialBankDetails} />
    </div>
  )
}
