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
  title: {
    default: 'Bhetty Collection | Chic, Unique, and Everything in Between',
    template: '%s | Bhetty Collection',
  },
  description:
    'Shop curated Male & Female Wears, Shoes, Bags & Accessories at Bhetty Collection. Chic, unique, and everything in between. Fast delivery across Nigeria.',
  keywords: [
    'Bhetty Collection',
    'fashion',
    'male wears',
    'female wears',
    'shoes',
    'bags',
    'accessories',
    'Nigeria',
  ],
  openGraph: {
    siteName: 'Bhetty Collection',
    locale: 'en_NG',
    type: 'website',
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
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}
