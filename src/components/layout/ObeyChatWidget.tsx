'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X, Send, Loader2 } from 'lucide-react'

interface ObeyChatWidgetProps {
  agentName: string
  welcomeMessage: string
  chatWidgetUrl?: string | null
  whatsappNumber?: string | null
  storeName: string
  storeSlug?: string
  primaryColor?: string
}

interface ChatMsg {
  role: 'user' | 'assistant'
  content: string
}

export function ObeyChatWidget({
  agentName,
  welcomeMessage,
  chatWidgetUrl,
  whatsappNumber,
  storeName,
  storeSlug,
  primaryColor = '#1E293B',
}: ObeyChatWidgetProps) {
  const [open, setOpen] = useState(false)
  const initialGreeting =
    welcomeMessage || 'Hi! How can I help you find a product or check your order today?'
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', content: initialGreeting },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const cleanedWa = whatsappNumber ? whatsappNumber.replace(/[^\d]/g, '') : ''
  const waHref = cleanedWa
    ? `https://wa.me/${cleanedWa}?text=${encodeURIComponent(`Hi ${storeName}, I have a question.`)}`
    : null

  const isEmbeddableChatUrl =
    Boolean(chatWidgetUrl) &&
    !/\/integrations\/obey-store\/sso|\/control-room|\/onboarding|\/login|\/register/i.test(
      chatWidgetUrl || ''
    )

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending, open])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || sending) return

    const nextHistory: ChatMsg[] = [...messages, { role: 'user', content: trimmed }]
    setMessages(nextHistory)
    setInput('')
    setSending(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeSlug,
          message: trimmed,
          history: nextHistory.slice(-8),
        }),
      })
      const data = await res.json().catch(() => ({}))
      const reply =
        res.ok && data?.reply
          ? String(data.reply)
          : "Sorry, I couldn't answer that right now. Please try again in a moment."
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Connection issue. Please try sending your message again.',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const quickPrompts = ['What products do you have?', 'Show categories', 'Delivery info']

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className="w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl overflow-hidden shadow-2xl border border-black/10 bg-white text-[#1A1F26] flex flex-col"
          style={{ height: 'min(480px, calc(100vh - 6.5rem))' }}
        >
          {/* Header */}
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{ backgroundColor: primaryColor }}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight truncate">
                {agentName || 'Store Assistant'}
              </p>
              <p className="text-[11px] text-white/85 truncate">{storeName}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat on WhatsApp"
                  aria-label="Chat on WhatsApp"
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                >
                  <MessageCircle size={14} />
                </a>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Body */}
          {isEmbeddableChatUrl ? (
            <iframe
              src={chatWidgetUrl!}
              title={`${agentName} - ${storeName}`}
              className="w-full flex-1 border-0 bg-white"
              allow="clipboard-write"
            />
          ) : (
            <>
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#FAF9F7]"
              >
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'text-white rounded-br-sm'
                          : 'bg-white border border-black/10 text-[#1A1F26] rounded-bl-sm shadow-sm'
                      }`}
                      style={
                        msg.role === 'user' ? { backgroundColor: primaryColor } : undefined
                      }
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-black/10 rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs text-black/60 inline-flex items-center gap-1.5 shadow-sm">
                      <Loader2 size={12} className="animate-spin" />
                      Typing...
                    </div>
                  </div>
                )}

                {messages.length === 1 && !sending && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => sendMessage(p)}
                        className="px-2.5 py-1 rounded-full text-[11px] bg-white border border-black/15 hover:border-black/35 text-[#1A1F26] transition-colors cursor-pointer"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage(input)
                }}
                className="p-2.5 border-t border-black/10 bg-white flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about products, prices, delivery..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black/[0.04] text-xs outline-none focus:ring-1 focus:ring-black/20"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="w-8 h-8 rounded-xl text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0 transition-opacity"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Send size={14} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close store chat' : `Open ${agentName}`}
        className="w-13 h-13 rounded-full text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        style={{ backgroundColor: primaryColor }}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  )
}
