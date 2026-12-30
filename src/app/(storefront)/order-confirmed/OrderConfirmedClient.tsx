'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense, useState, useEffect } from 'react'
import type { BankDetails } from '@/lib/site-settings'

function ConfirmedContent({ bankDetails, whatsappNumber, basePath = '' }: { bankDetails: BankDetails; whatsappNumber: string; basePath?: string }) {
  const params = useSearchParams()
  const ref = params.get('ref') || ''
  const isTransfer = params.get('method') === 'transfer' || ref.startsWith('BT-')
  const [storedWaUrl, setStoredWaUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!ref) return
    try {
      const saved = sessionStorage.getItem(`wa_order_${ref}`)
      if (saved) setStoredWaUrl(saved)
    } catch {
      // ignore storage errors
    }
  }, [ref])

  const waText = encodeURIComponent(
    isTransfer && ref
      ? `Hello! I am sending my payment receipt for Order Reference: ${ref}`
      : `Hello! I have a question about my order${ref ? ` (${ref})` : ''}.`
  )
  const waHref = storedWaUrl || `https://wa.me/${whatsappNumber}?text=${waText}`

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F4F0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ maxWidth: '520px', width: '100%', textAlign: 'center' }}>

        {/* Gold checkmark */}
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: 'rgba(184,136,44,0.12)', border: '2px solid #B8882C', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#B8882C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h1 className="font-display font-bold" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: '#0D0D0D', marginBottom: '12px', lineHeight: 1.2 }}>
          {isTransfer ? 'Order Reserved — Awaiting Transfer' : 'Order Confirmed!'}
        </h1>

        <p style={{ color: '#7A7069', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '28px' }}>
          {isTransfer
            ? 'Thank you for your order! Your order has been saved with pending status. Complete your bank transfer below and send your receipt on WhatsApp for quick confirmation.'
            : "Thank you for your order. Your payment was successful and we've received your order. A confirmation email is on its way to your inbox."}
        </p>

        {ref && (
          <div style={{ background: '#fff', border: '1px solid #E8E5DF', borderRadius: '4px', padding: '16px 20px', marginBottom: '20px', textAlign: 'left' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B8882C', margin: '0 0 4px' }}>
              {isTransfer ? 'Order Reference (Use as Narration)' : 'Payment Reference'}
            </p>
            <p style={{ fontFamily: 'monospace', fontSize: '0.95rem', fontWeight: 700, color: '#0D0D0D', margin: 0 }}>{ref}</p>
          </div>
        )}

        {isTransfer && (bankDetails.bankName || bankDetails.accountNumber) && (
          <div style={{ background: '#fff', border: '1px solid #E8E5DF', borderRadius: '4px', padding: '20px', marginBottom: '24px', textAlign: 'left' }}>
            <p style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B8882C', margin: '0 0 12px' }}>
              Bank Transfer Details
            </p>
            {bankDetails.bankName && (
              <p style={{ fontSize: '0.88rem', color: '#0D0D0D', margin: '0 0 6px' }}>
                <strong>Bank:</strong> {bankDetails.bankName}
              </p>
            )}
            {bankDetails.accountNumber && (
              <p style={{ fontSize: '0.95rem', color: '#0D0D0D', margin: '0 0 6px', fontFamily: 'monospace' }}>
                <strong>Account Number:</strong> {bankDetails.accountNumber}
              </p>
            )}
            {bankDetails.accountName && (
              <p style={{ fontSize: '0.88rem', color: '#0D0D0D', margin: '0 0 10px' }}>
                <strong>Account Name:</strong> {bankDetails.accountName}
              </p>
            )}
            {bankDetails.instructions && (
              <p style={{ fontSize: '0.78rem', color: '#7A7069', margin: 0, lineHeight: 1.5 }}>
                {bankDetails.instructions}
              </p>
            )}
          </div>
        )}

        <p style={{ fontSize: '0.8rem', color: '#7A7069', marginBottom: '32px' }}>
          We&apos;ll contact you shortly to confirm delivery details. Questions? WhatsApp us at{' '}
          <a href={waHref} target="_blank" rel="noopener noreferrer" style={{ color: '#B8882C', fontWeight: 600 }}>+{whatsappNumber}</a>
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href={`${basePath}/shop`}
            style={{ display: 'inline-block', padding: '0.875rem 2rem', backgroundColor: '#0D0D0D', color: '#fff', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none', borderRadius: '2px' }}
          >
            Continue Shopping
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', padding: '0.875rem 2rem', backgroundColor: isTransfer ? '#16A34A' : 'transparent', color: isTransfer ? '#fff' : '#B8882C', border: isTransfer ? '1px solid #16A34A' : '1px solid #B8882C', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none', borderRadius: '2px' }}
          >
            {isTransfer ? 'Send Receipt on WhatsApp' : 'Chat with Us'}
          </a>
        </div>
      </div>
    </div>
  )
}

export function OrderConfirmedClient({ bankDetails, whatsappNumber, basePath = '' }: { bankDetails: BankDetails; whatsappNumber: string; basePath?: string }) {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading…</div>}>
      <ConfirmedContent bankDetails={bankDetails} whatsappNumber={whatsappNumber} basePath={basePath} />
    </Suspense>
  )
}
