import Image from 'next/image'
import Link from 'next/link'
import { getSiteContactSettings } from '@/lib/site-settings'

const footerLinks = {
  Shop: [
    { href: '/shop', label: 'All Products' },
    { href: '/shop/category/male-wears', label: 'Male Wears' },
    { href: '/shop/category/female-wears', label: 'Female Wears' },
    { href: '/shop/category/shoes', label: 'Shoes' },
    { href: '/shop/category/bags', label: 'Bags' },
    { href: '/shop/category/accessories', label: 'Accessories' },
  ],
  Help: [
    { href: '/delivery', label: 'Delivery & Returns' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact Us' },
  ],
  Legal: [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
  ],
}

export default async function Footer() {
  const contact = await getSiteContactSettings()
  const whatsapp = contact.whatsappNumber

  return (
    <footer style={{ backgroundColor: '#1A1F26', color: 'rgba(255,255,255,0.68)' }}>
      {/* Coral & Gold top border */}
      <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, #E85D75 30%, #D4AF37 70%, transparent)' }} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">

          {/* Brand column */}
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-11 h-11 flex-shrink-0 rounded-full overflow-hidden border border-[#D4AF37]/50">
                <Image src="/brand/logo.jpg" alt="Bhetty Collection" fill className="object-cover" />
              </div>
              <div>
                <span className="font-display text-lg font-bold block leading-tight" style={{ color: '#FFFFFF' }}>
                  Bhetty Collection
                </span>
                <span className="text-[11px] italic" style={{ color: '#D4AF37' }}>
                  Chic, unique, and Everything in between
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Male &amp; Female Wears, Shoes, Bags &amp; Accessories — curated with style and delivered across all 36 Nigerian states.
            </p>
            <div className="mt-4 space-y-1 text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>
              <p>
                Call / WhatsApp:{' '}
                <a href={`tel:${contact.phonePrimary}`} className="hover:text-[#E85D75] transition-colors">{contact.phonePrimary}</a>
                {contact.phoneSecondary && (
                  <>
                    {' '}·{' '}
                    <a href={`tel:${contact.phoneSecondary}`} className="hover:text-[#E85D75] transition-colors">{contact.phoneSecondary}</a>
                  </>
                )}
              </p>
            </div>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-sm font-medium transition-colors"
              style={{ color: '#E85D75' }}
            >
              <span style={{ display: 'inline-block', width: '16px', height: '1px', backgroundColor: '#E85D75' }} />
              Chat on WhatsApp
            </a>

            {/* Social Icons */}
            <div className="flex items-center gap-4 mt-6">
              <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-[#E85D75] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href={contact.tiktokUrl} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-[#E85D75] transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
              </a>
            </div>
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
                {links.map(link => (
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
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.72rem', letterSpacing: '0.05em', color: 'rgba(255,255,255,0.35)' }}
        >
          <span>© {new Date().getFullYear()} Bhetty Collection. All rights reserved.</span>
          <span style={{ color: 'rgba(212,175,55,0.7)' }}>Powered by Paystack · Secured by Clerk</span>
        </div>
      </div>
    </footer>
  )
}
