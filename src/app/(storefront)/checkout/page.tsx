import CheckoutClient from './CheckoutClient'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getDeliveryRates, getSiteContactSettings } from '@/lib/site-settings'
import { getCurrentStorefront, getCurrentStoreBasePath } from '@/lib/current-store'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Checkout",
}

export default async function CheckoutPage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in?redirect_url=/checkout')
  }

  const [store, basePath] = await Promise.all([
    getCurrentStorefront(),
    getCurrentStoreBasePath(),
  ])
  const [deliveryRates, contact] = await Promise.all([
    getDeliveryRates(store?.id),
    getSiteContactSettings(store?.id),
  ])
  const rawWhatsapp = (contact.whatsappNumber || store?.whatsapp_number || '').replace(/[^0-9]/g, '')
  const whatsappNumber = rawWhatsapp.startsWith('0') && rawWhatsapp.length === 11
    ? `234${rawWhatsapp.slice(1)}`
    : rawWhatsapp

  return (
    <CheckoutClient
      deliveryRates={deliveryRates}
      whatsappNumber={whatsappNumber}
      basePath={basePath}
    />
  )
}
