'use client'

import { useState, useEffect } from 'react'
import { useCartStore, CartItem } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { verifyAndSaveOrder, createDirectTransferOrder } from './actions'
import { DEFAULT_DELIVERY_RATES, type DeliveryRate } from '@/lib/site-settings'

declare global {
  interface Window {
    PaystackPop: any
  }
}

export default function CheckoutClient({ deliveryRates = DEFAULT_DELIVERY_RATES }: { deliveryRates?: DeliveryRate[] }) {
  const rates = deliveryRates.length > 0 ? deliveryRates : DEFAULT_DELIVERY_RATES
  const { items, clearCart } = useCartStore()
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')

  // Discount code state
  const [promoCode, setPromoCode] = useState('')
  const [promoOpen, setPromoOpen] = useState(false)
  const [promoLoading, setPromoLoading] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState<{
    discountKobo: number
    description: string
    codeId: string
  } | null>(null)

  const [deliveryState, setDeliveryState] = useState(rates[0]?.state || 'Lagos')

  useEffect(() => { setMounted(true) }, [])

  const selectedRate = rates.find(r => r.state === deliveryState) || rates[0]
  const deliveryFeeKobo = selectedRate?.feeKobo ?? 0

  const subtotal = items.reduce((sum: number, i: CartItem) => sum + i.priceKobo * i.quantity, 0)
  const discountKobo = appliedDiscount?.discountKobo ?? 0
  const total = Math.max(0, subtotal - discountKobo) + deliveryFeeKobo

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoError('')
    try {
      const res = await fetch('/api/discount/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode, orderTotal: subtotal }),
      })
      const data = await res.json()
      if (data.valid) {
        setAppliedDiscount({ discountKobo: data.discountKobo, description: data.description, codeId: data.codeId })
        setPromoOpen(false)
      } else {
        setPromoError(data.error || 'Invalid code')
      }
    } catch {
      setPromoError('Could not validate code. Please try again.')
    }
    setPromoLoading(false)
  }

  const inputCls = 'w-full border border-[#E8E5DF] rounded bg-white px-4 py-3 text-sm text-[#0D0D0D] focus:outline-none transition-colors'

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) { setError('Your cart is empty.'); return }
    setError('')
    setIsProcessing(true)

    try {
      // Load Paystack inline script if not already loaded
      if (!window.PaystackPop) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://js.paystack.co/v1/inline.js'
          script.onload = () => resolve()
          script.onerror = () => reject(new Error('Could not load Paystack'))
          document.head.appendChild(script)
        })
      }

      const handler = window.PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
        email,
        amount: total, // already in kobo
        currency: 'NGN',
        ref: 'TJH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
        metadata: {
          custom_fields: [
            { display_name: 'Customer Name', variable_name: 'customer_name', value: name },
            { display_name: 'Phone', variable_name: 'phone', value: phone },
          ],
        },
        callback: function(response: { reference: string }) {
          (async () => {
            try {
              const result = await verifyAndSaveOrder({
                reference: response.reference,
                customerName: name,
                customerEmail: email,
                customerPhone: phone,
                deliveryAddress: address,
                items: items.map((i: CartItem) => ({
                  productId: i.productId,
                  name: i.name,
                  priceKobo: i.priceKobo,
                  quantity: i.quantity,
                  image: i.image,
                  size: i.size,
                  color: i.color,
                })),
                totalKobo: total,
              })

              if (result.success) {
                clearCart()
                router.push('/order-confirmed?ref=' + response.reference)
              } else {
                setError(result.error || 'Payment was received but order could not be saved. Please contact us.')
                setIsProcessing(false)
              }
            } catch (err: any) {
              setError('Something went wrong after payment: ' + err.message)
              setIsProcessing(false)
            }
          })()
        },
        onClose: () => {
          setIsProcessing(false)
        },
      })

      handler.openIframe()
    } catch (err: any) {
      setError(err.message || 'Could not initialise payment.')
      setIsProcessing(false)
    }
  }

  if (!mounted) return null

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', backgroundColor: '#F5F4F0' }}>
        <p style={{ color: '#7A7069', fontSize: '1rem' }}>Your cart is empty.</p>
        <Link href="/shop" style={{ color: '#B8882C', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Continue Shopping</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F4F0', paddingTop: '100px', paddingBottom: '80px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>

        {/* Back link */}
        <Link
          href="/shop"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7A7069', marginBottom: '2.5rem', textDecoration: 'none' }}
        >
          ← Back to Shop
        </Link>

        <h1 className="font-display font-bold" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: '#0D0D0D', marginBottom: '2.5rem' }}>
          Checkout
        </h1>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">

          {/* ── LEFT: Customer form ──────────────────────────────────────── */}
          <form onSubmit={handlePay} className="w-full flex-1">

            {/* Contact */}
            <section style={{ background: '#fff', borderRadius: '4px', padding: '28px', marginBottom: '20px', border: '1px solid #E8E5DF' }}>
              <h2 style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B8882C', marginBottom: '20px' }}>Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7A7069', marginBottom: '6px' }}>Full Name *</label>
                  <input required value={name} onChange={e => setName(e.target.value)} placeholder="Amaka Johnson" className={inputCls} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7A7069', marginBottom: '6px' }}>Email *</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="amaka@email.com" className={inputCls} />
                </div>
                <div className="md:col-span-2">
                  <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7A7069', marginBottom: '6px' }}>Phone Number *</label>
                  <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+234 800 000 0000" className={inputCls} />
                </div>
              </div>
            </section>

            {/* Delivery */}
            <section style={{ background: '#fff', borderRadius: '4px', padding: '28px', marginBottom: '20px', border: '1px solid #E8E5DF' }}>
              <h2 style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B8882C', marginBottom: '20px' }}>Delivery Address</h2>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6B7280', marginBottom: '6px' }}>Delivery State *</label>
                <select
                  value={deliveryState}
                  onChange={e => setDeliveryState(e.target.value)}
                  className={inputCls}
                >
                  {rates.map((r) => (
                    <option key={r.state} value={r.state}>
                      {r.state} ({formatPrice(r.feeKobo)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6B7280', marginBottom: '6px' }}>Full Address *</label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="House no., street, city, state, postal code"
                  className={inputCls}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '14px', padding: '12px', backgroundColor: '#FAF8F5', borderRadius: '4px', border: '1px solid #E5E0D8' }}>
                <strong>Delivery Notice:</strong> Orders arrive within 2–3 working days across Nigeria.
              </div>
            </section>

            {/* Error */}
            {error && (
              <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '4px', padding: '12px 16px', marginBottom: '20px', color: '#dc2626', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            {/* Pay button */}
            <button
              type="submit"
              disabled={isProcessing}
              style={{
                width: '100%',
                padding: '1.1rem',
                backgroundColor: isProcessing ? '#A07020' : '#B8882C',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
              }}
            >
              {isProcessing ? (
                <>
                  <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                  Processing…
                </>
              ) : (
                'Pay ' + formatPrice(total) + ' Securely (Paystack)'
              )}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '14px 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E5DF' }} />
              <span style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#7A7069' }}>OR</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E5DF' }} />
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={async () => {
                if (items.length === 0) { setError('Your cart is empty.'); return }
                if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
                  setError('Please fill in your contact information and delivery address before proceeding to direct transfer.')
                  return
                }
                setError('')
                setIsProcessing(true)
                try {
                  const res = await createDirectTransferOrder({
                    customerName: name.trim(),
                    customerEmail: email.trim(),
                    customerPhone: phone.trim(),
                    deliveryAddress: `${address.trim()} (${deliveryState})`,
                    items: items.map((i: CartItem) => ({
                      productId: i.productId,
                      name: i.name,
                      priceKobo: i.priceKobo,
                      quantity: i.quantity,
                      image: i.image,
                      size: i.size,
                      color: i.color,
                    })),
                    totalKobo: total,
                  })

                  if (!res.success || !res.reference) {
                    setError(res.error || 'Could not create your pending order. Please try again.')
                    setIsProcessing(false)
                    return
                  }

                  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2349037403429'
                  const itemLines = items.map((i: CartItem, idx: number) => {
                    const variant = [i.size ? `Size: ${i.size}` : '', i.color ? `Colour: ${i.color}` : ''].filter(Boolean).join(', ')
                    return `${idx + 1}. ${i.name}${variant ? ` (${variant})` : ''} × ${i.quantity} — ${formatPrice(i.priceKobo * i.quantity)}`
                  }).join('\n')

                  const message = [
                    'Hello! I would like to pay via *Direct Bank Transfer* for my order:',
                    `*Order Reference:* ${res.reference}`,
                    '',
                    '*Order Items:*',
                    itemLines,
                    '',
                    `*Subtotal:* ${formatPrice(subtotal)}`,
                    `*Delivery (${deliveryState}):* ${formatPrice(deliveryFeeKobo)}`,
                    ...(discountKobo > 0 ? [`*Discount:* -${formatPrice(discountKobo)}`] : []),
                    `*Total:* ${formatPrice(total)}`,
                    '',
                    '*Customer Details:*',
                    `Name: ${name.trim()}`,
                    `Email: ${email.trim()}`,
                    `Phone: ${phone.trim()}`,
                    `State: ${deliveryState}`,
                    `Address: ${address.trim()}`,
                    '',
                    'I will send my payment receipt shortly. Thank you!',
                  ].join('\n')

                  const waUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`
                  try {
                    sessionStorage.setItem(`wa_order_${res.reference}`, waUrl)
                  } catch {
                    // ignore storage errors
                  }

                  window.open(waUrl, '_blank', 'noopener,noreferrer')
                  clearCart()
                  router.push(`/order-confirmed?ref=${res.reference}&method=transfer`)
                } catch (err: any) {
                  setError(err.message || 'Something went wrong. Please try again.')
                  setIsProcessing(false)
                }
              }}
              style={{
                width: '100%',
                padding: '1.05rem',
                backgroundColor: isProcessing ? '#15803D' : '#16A34A',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.82rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
              }}
            >
              {isProcessing ? 'Creating Order…' : 'Pay via Direct Transfer (WhatsApp)'}
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.7rem', color: '#7A7069', marginTop: '12px' }}>
              Secured by Paystack or complete your bank transfer directly with our team on WhatsApp
            </p>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </form>

          {/* ── RIGHT: Order summary ─────────────────────────────────────── */}
          <div className="w-full lg:w-[420px] lg:shrink-0 lg:sticky lg:top-[100px]">
            <div style={{ background: '#fff', borderRadius: '4px', padding: '28px', border: '1px solid #E8E5DF' }}>
              <h2 style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B8882C', marginBottom: '20px' }}>Order Summary</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                {items.map((item: CartItem) => (
                  <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '56px', height: '68px', backgroundColor: '#E8E5DF', flexShrink: 0, borderRadius: '2px', overflow: 'hidden' }}>
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : null}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0D0D0D', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '3px' }}>
                        {item.size && <span style={{ fontSize: '0.68rem', color: '#7A7069' }}>Size: {item.size}</span>}
                        {item.color && <span style={{ fontSize: '0.68rem', color: '#7A7069' }}>· {item.color}</span>}
                        <span style={{ fontSize: '0.68rem', color: '#7A7069' }}>· Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0D0D0D', margin: 0, flexShrink: 0 }}>{formatPrice(item.priceKobo * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #E8E5DF', paddingTop: '16px' }}>
                {/* Promo code */}
                {appliedDiscount ? (
                  <div style={{ marginBottom: '12px', padding: '10px 12px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 600 }}>
                      🎉 {appliedDiscount.description} applied
                    </span>
                    <button
                      onClick={() => { setAppliedDiscount(null); setPromoCode('') }}
                      style={{ fontSize: '0.7rem', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div style={{ marginBottom: '14px' }}>
                    {promoOpen ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          value={promoCode}
                          onChange={e => setPromoCode(e.target.value.toUpperCase())}
                          placeholder="PROMO CODE"
                          style={{ flex: 1, border: '1px solid #E8E5DF', borderRadius: '4px', padding: '8px 12px', fontSize: '0.8rem', fontFamily: 'monospace', outline: 'none' }}
                          onKeyDown={e => e.key === 'Enter' && handleApplyPromo()}
                        />
                        <button
                          onClick={handleApplyPromo}
                          disabled={promoLoading}
                          style={{ padding: '8px 14px', backgroundColor: '#0D0D0D', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, cursor: promoLoading ? 'not-allowed' : 'pointer', opacity: promoLoading ? 0.6 : 1 }}
                        >
                          {promoLoading ? '...' : 'Apply'}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setPromoOpen(true)}
                        style={{ fontSize: '0.75rem', color: '#B8882C', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      >
                        + Have a promo code?
                      </button>
                    )}
                    {promoError && <p style={{ fontSize: '0.72rem', color: '#dc2626', marginTop: '4px' }}>{promoError}</p>}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6B7280' }}>Subtotal</span>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1A1F26' }}>{formatPrice(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6B7280' }}>Delivery ({deliveryState})</span>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#1A1F26' }}>{formatPrice(deliveryFeeKobo)}</span>
                </div>
                {discountKobo > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#16a34a' }}>Discount</span>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: '#16a34a' }}>- {formatPrice(discountKobo)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #E5E0D8' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1A1F26' }}>Total</span>
                  <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-store-primary, #E85D75)' }}>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
