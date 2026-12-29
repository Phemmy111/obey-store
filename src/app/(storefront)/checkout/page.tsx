import CheckoutClient from './CheckoutClient'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getDeliveryRates } from '@/lib/site-settings'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Checkout — Bhetty Collection",
}

export default async function CheckoutPage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in?redirect_url=/checkout')
  }

  const deliveryRates = await getDeliveryRates()

  return <CheckoutClient deliveryRates={deliveryRates} />
}
