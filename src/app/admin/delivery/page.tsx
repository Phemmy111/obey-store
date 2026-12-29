import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getDeliveryRates } from '@/lib/site-settings'
import { DeliveryRatesClient } from '@/components/admin/DeliveryRatesClient'

export const dynamic = 'force-dynamic'

export default async function AdminDeliveryPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const initialRates = await getDeliveryRates()

  return (
    <div className="p-6 md:p-10">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-[#0D0D0D]">Delivery &amp; Shipping</h1>
        <p className="text-[#7A7069] mt-2">
          Manage delivery states, locations, and shipping prices shown at checkout.
        </p>
      </div>
      <DeliveryRatesClient initialRates={initialRates} />
    </div>
  )
}
