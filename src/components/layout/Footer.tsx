import Image from 'next/image'
import Link from 'next/link'
import { getFooterSettings, getSiteContactSettings } from '@/lib/site-settings'
import { getCurrentStorefront, getCurrentStoreBasePath } from '@/lib/current-store'

export default async function Footer({
  categories = [],
}: {
  categories?: { name: string; slug: string }[]
}) {
  const [store, basePath] = await Promise.all([
    getCurrentStorefront(),
    getCurrentStoreBasePath(),
  ])
  const [contact, footer] = await Promise.all([
    getSiteContactSettings(store?.id),
    getFooterSettings(store?.id),
  ])

  const storeName = store?.name || 'Our Store'
  const logoUrl = store?.logo_url || null
  const primaryColor = store?.primary_color || '#E85D75'
  const tagline = store?.tagline || ''
  const bio =
    footer.bio ||
    tagline ||
    `Shop quality products from ${storeName}. Fast delivery and friendly support.`
  const whatsapp = store?.whatsapp_number || contact.whatsappNumber
  const email = store?.email || contact.contactEmail
  const copyrightText =
    footer.copyrightText || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`

  const footerLinks = {
    Shop: [
      { href: `${basePath}/shop`, label: 'All Products' },
      ...categories.slice(0, 5).map((c) => ({
        href: `${basePath}/shop/category/${c.slug}`,
        label: c.name,
      })),
    ],
    Help: [
      { href: `${basePath}/delivery`, label: 'Delivery & Returns' },
      { href: `${basePath}/faq`, label: 'FAQ' },
      { href: `${basePath}/contact`, label: 'Contact Us' },
    ],
    Legal: [
      { href: `${basePath}/privacy`, label: 'Privacy Policy' },
      { href: `${basePath}/terms`, label: 'Terms & Conditions' },
    ],
  }

  return (
    <footer style={{ backgroundColor: '#1A1F26', color: 'rgba(255,255,255,0.68)' }}>
      {/* Accent top border */}
      <div
        style={{
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${primaryColor} 30%, #D4AF37 70%, transparent)`,
        }}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
          {/* Brand column */}
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-4">
              {logoUrl ? (
                <div className="relative w-11 h-11 flex-shrink-0 rounded-full overflow-hidden border border-[#D4AF37]/50">
                  <Image src={logoUrl} alt={storeName} fill className="object-cover" />
                </div>
              ) : (
                <div
                  className="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center font-display font-bold text-lg text-white border border-white/20"
                  style={{ backgroundColor: primaryColor }}
                >
                  {storeName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <span
                  className="font-display text-lg font-bold block leading-tight"
                  style={{ color: '#FFFFFF' }}
                >
                  {storeName}
                </span>
                {tagline && (
                  <span className="text-[11px] italic" style={{ color: '#D4AF37' }}>
                    {tagline}
                  </span>
                )}
              </div>
            </div>
            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: 'rgba(255,255,255,0.55)' }}
            >
              {bio}
            </p>
            {(contact.phonePrimary || contact.phoneSecondary || email) && (
              <div className="mt-4 space-y-1 text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {(contact.phonePrimary || contact.phoneSecondary) && (
                  <p>
                    Call / WhatsApp:{' '}
                    {contact.phonePrimary && (
                      <a
                        href={`tel:${contact.phonePrimary}`}
                        className="hover:text-white transition-colors"
                      >
                        {contact.phonePrimary}
                      </a>
                    )}
                    {contact.phonePrimary && contact.phoneSecondary && ' · '}
                    {contact.phoneSecondary && (
                      <a
                        href={`tel:${contact.phoneSecondary}`}
                        className="hover:text-white transition-colors"
                      >
                        {contact.phoneSecondary}
                      </a>
                    )}
                  </p>
                )}
                {email && (
                  <p>
                    Email:{' '}
                    <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                      {email}
                    </a>
                  </p>
                )}
              </div>
            )}
            {footer.showWhatsapp && whatsapp && (
              <a
                href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-5 text-sm font-medium transition-colors"
                style={{ color: primaryColor }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    width: '16px',
                    height: '1px',
                    backgroundColor: primaryColor,
                  }}
                />
                Chat on WhatsApp
              </a>
            )}

            {/* Social Icons */}
            {footer.showSocials && (contact.instagramUrl || contact.tiktokUrl) && (
              <div className="flex items-center gap-4 mt-6">
                {contact.instagramUrl && (
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                )}
                {contact.tiktokUrl && (
                  <a
                    href={contact.tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4
                className="text-xs font-semibold uppercase mb-5"
                style={{ color: '#D4AF37', letterSpacing: '0.15em' }}
              >
                {group}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            fontSize: '0.72rem',
            letterSpacing: '0.05em',
            color: 'rgba(255,255,255,0.35)',
          }}
        >
          <span>{copyrightText}</span>
          <span style={{ color: 'rgba(212,175,55,0.7)' }}>Powered by Obey Store</span>
        </div>
      </div>
    </footer>
  )
}
