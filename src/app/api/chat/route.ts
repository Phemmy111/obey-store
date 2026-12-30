import { NextRequest, NextResponse } from 'next/server'
import { getCurrentStorefront } from '@/lib/current-store'
import { getStoreBySlug } from '@/lib/stores'
import { buildStoreContext } from '@/lib/obey-business'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

function buildFallbackReply(
  question: string,
  context: Awaited<ReturnType<typeof buildStoreContext>>
): string {
  const q = question.toLowerCase()
  const { store, products, categories, policies } = context

  // Greeting
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q.trim())) {
    return `Hi! Welcome to ${store.name}. I can help you find products, check prices or availability, explore categories, or answer delivery questions. What are you looking for today?`
  }

  // Delivery / shipping
  if (/deliver|ship|shipping|dispatch|location|address|how long/.test(q)) {
    const deliveryNote =
      policies?.delivery && typeof policies.delivery === 'object'
        ? JSON.stringify(policies.delivery).slice(0, 260)
        : null
    return deliveryNote
      ? `For delivery details at ${store.name}, visit ${store.pages.delivery}. We also share updates at checkout and via WhatsApp.`
      : `You can view our delivery options and timelines at ${store.pages.delivery}, or proceed to checkout to see rates for your location.`
  }

  // Order lookup
  if (/order|track|tracking|where is my/.test(q)) {
    return `To check your order status, please share your order reference number or reach out via WhatsApp${store.whatsappNumber ? ` (${store.whatsappNumber})` : ''} with your order email so we can pull it up right away.`
  }

  // Categories
  if (/categor|collection|what do you sell|menu|catalog|shop/.test(q)) {
    if (categories.length === 0) {
      return `You can browse everything available at ${store.name} here: ${store.pages.shop}`
    }
    const list = categories
      .slice(0, 8)
      .map((c: any) => c.name)
      .join(', ')
    return `At ${store.name}, we carry: ${list}. Browse the full catalog at ${store.pages.shop}.`
  }

  // Product matching by keywords
  const words = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'how', 'much', 'have', 'you', 'any', 'price', 'cost', 'does'].includes(w))

  if (words.length > 0 && products.length > 0) {
    const matches = products
      .filter((p: any) => {
        const hay = `${p.name} ${p.category || ''} ${p.description || ''}`.toLowerCase()
        return words.some((w) => hay.includes(w))
      })
      .slice(0, 4)

    if (matches.length > 0) {
      const lines = matches.map(
        (p: any) =>
          `• ${p.name} — ${p.priceFormatted}${p.inStock === false ? ' (Out of stock)' : ' (In stock)'}`
      )
      return `Here are matching items at ${store.name}:\n${lines.join('\n')}\n\nYou can browse or order them at ${store.pages.shop}.`
    }
  }

  // Product listing / price / featured fallback
  if (
    /product|item|sell|list|show|buy|price|cost|how much|available|in stock|recommend|popular|new|what do you have/.test(
      q
    )
  ) {
    if (products.length > 0) {
      const sample = products
        .slice(0, 6)
        .map(
          (p: any) =>
            `• ${p.name} — ${p.priceFormatted}${p.inStock === false ? ' (Out of stock)' : ''}`
        )
        .join('\n')
      return `Here are products currently available at ${store.name}:\n${sample}\n\nBrowse all products at ${store.pages.shop}.`
    }
    return `${store.name} is still adding products to the catalog. You can check back soon or visit ${store.pages.shop}.`
  }

  return `I'm happy to help with ${store.name}! You can ask me about our products, prices, categories, availability, or delivery. You can also browse the store directly at ${store.pages.shop}.`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const message = String(body?.message || '').trim()
    const history: ChatMessage[] = Array.isArray(body?.history) ? body.history.slice(-8) : []
    const requestedSlug = typeof body?.storeSlug === 'string' ? body.storeSlug.trim() : ''

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const store =
      (await getCurrentStorefront()) || (requestedSlug ? await getStoreBySlug(requestedSlug) : null)
    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const context = await buildStoreContext(store)
    const systemPrompt = [
      `You are the helpful, friendly AI shopping assistant for "${context.store.name}".`,
      context.store.tagline ? `Store tagline: ${context.store.tagline}` : '',
      `Currency: ${context.store.currency}. Store URL: ${context.store.url}. Shop URL: ${context.store.pages.shop}. Delivery URL: ${context.store.pages.delivery}.`,
      `Categories: ${context.categories.map((c: any) => c.name).join(', ') || 'None listed'}.`,
      `Products (${context.products.length}):\n${context.products
        .slice(0, 40)
        .map(
          (p: any) =>
            `- ${p.name} | ${p.priceFormatted} | ${p.inStock === false ? 'Out of stock' : 'In stock'}${p.category ? ` | ${p.category}` : ''}`
        )
        .join('\n')}`,
      'Answer concisely, accurately, and warmly. Only quote prices/products from the list above.',
    ]
      .filter(Boolean)
      .join('\n')

    // 1. Try OpenAI if configured
    const openAiKey = process.env.OPENAI_API_KEY?.trim()
    if (openAiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.5,
          max_tokens: 300,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.map((m) => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              content: String(m.content || '').slice(0, 500),
            })),
            { role: 'user', content: message.slice(0, 500) },
          ],
        }),
      }).catch(() => null)

      if (res && res.ok) {
        const data = await res.json().catch(() => null)
        const reply = data?.choices?.[0]?.message?.content?.trim()
        if (reply) {
          return NextResponse.json({ reply, source: 'openai' })
        }
      }
    }

    // 2. Fallback to live catalog-grounded store assistant
    const reply = buildFallbackReply(message, context)
    return NextResponse.json({ reply, source: 'catalog' })
  } catch (err: any) {
    console.error('Storefront chat error:', err)
    return NextResponse.json(
      { error: err?.message || 'Unable to process message right now.' },
      { status: 500 }
    )
  }
}
