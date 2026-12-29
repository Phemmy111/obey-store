import { getBankDetails, getSiteContactSettings } from '@/lib/site-settings'
import { OrderConfirmedClient } from './OrderConfirmedClient'

export const dynamic = 'force-dynamic'

export default async function OrderConfirmedPage() {
  const [bankDetails, contact] = await Promise.all([
    getBankDetails(),
    getSiteContactSettings(),
  ])

  return <OrderConfirmedClient bankDetails={bankDetails} whatsappNumber={contact.whatsappNumber} />
}
