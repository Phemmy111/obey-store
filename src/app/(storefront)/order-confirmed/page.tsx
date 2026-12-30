import { getBankDetails, getSiteContactSettings } from '@/lib/site-settings'
import { getCurrentStorefront, getCurrentStoreBasePath } from '@/lib/current-store'
import { OrderConfirmedClient } from './OrderConfirmedClient'

export const dynamic = 'force-dynamic'

export default async function OrderConfirmedPage() {
  const [store, basePath] = await Promise.all([
    getCurrentStorefront(),
    getCurrentStoreBasePath(),
  ])
  const [bankDetails, contact] = await Promise.all([
    getBankDetails(store?.id),
    getSiteContactSettings(store?.id),
  ])
  const rawWhatsapp = (contact.whatsappNumber || store?.whatsapp_number || '').replace(/[^0-9]/g, '')
  const whatsappNumber = rawWhatsapp.startsWith('0') && rawWhatsapp.length === 11
    ? `234${rawWhatsapp.slice(1)}`
    : rawWhatsapp

  return <OrderConfirmedClient bankDetails={bankDetails} whatsappNumber={whatsappNumber} basePath={basePath} />
}
