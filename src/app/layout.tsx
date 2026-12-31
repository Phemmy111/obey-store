import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
})

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(`https://${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'obeystore.site'}`),
  title: {
    default: 'Obey Store — Launch your business website in minutes',
    template: '%s | Obey Store',
  },
  description:
    'Create a clean, mobile-ready online storefront on your own subdomain in minutes. No coding required.',
  keywords: [
    'Obey Store',
    'no-code website builder',
    'online store',
    'storefront',
    'ecommerce',
    'Nigeria',
  ],
  icons: {
    icon: '/obey-store-logo.jpg',
    apple: '/obey-store-logo.jpg',
  },
  openGraph: {
    siteName: 'Obey Store',
    locale: 'en_NG',
    type: 'website',
    url: '/',
    images: [{ url: '/obey-store-logo.jpg', width: 1024, height: 1024, alt: 'Obey Store' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Obey Store — Launch your business website in minutes',
    description:
      'Create a clean, mobile-ready online storefront on your own subdomain in minutes. No coding required.',
    images: ['/obey-store-logo.jpg'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col antialiased" style={{ backgroundColor: '#FAF8F5', color: '#1A1F26' }}>
        <ClerkProvider
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          afterSignOutUrl="/"
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}
