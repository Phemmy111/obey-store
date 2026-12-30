'use client'

import { useState } from 'react'
import { MessageCircle, X, ExternalLink } from 'lucide-react'

interface ObeyChatWidgetProps {
  agentName: string
  welcomeMessage: string
  chatWidgetUrl?: string | null
  whatsappNumber?: string | null
  storeName: string
  primaryColor?: string
}

export function ObeyChatWidget({
  agentName,
  welcomeMessage,
  chatWidgetUrl,
  whatsappNumber,
  storeName,
  primaryColor = '#E85D75',
}: ObeyChatWidgetProps) {
  const [open, setOpen] = useState(false)

  const cleanedWa = whatsappNumber ? whatsappNumber.replace(/[^\d]/g, '') : ''
  const waHref = cleanedWa
    ? `https://wa.me/${cleanedWa}?text=${encodeURIComponent(`Hi ${storeName}, I have a question.`)}`
    : null

  const isEmbeddableChatUrl =
    Boolean(chatWidgetUrl) &&
    !/\/integrations\/obey-store\/sso|\/control-room|\/onboarding|\/login|\/register/i.test(
      chatWidgetUrl || ''
    )

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          className="w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl overflow-hidden shadow-2xl border border-black/10 bg-white text-[#1A1F26] flex flex-col"
          style={{ maxHeight: 'min(520px, calc(100vh - 6.5rem))' }}
        >
          {/* Header */}
          <div
            className="px-4 py-3.5 text-white flex items-center justify-between"
            style={{ backgroundColor: primaryColor }}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight truncate">
                {agentName || 'Store Assistant'}
              </p>
              <p className="text-[11px] text-white/85 truncate">{storeName}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X size={15} />
            </button>
          </div>

          {/* Body */}
          {isEmbeddableChatUrl ? (
            <iframe
              src={chatWidgetUrl!}
              title={`${agentName} - ${storeName}`}
              className="w-full h-[420px] border-0 bg-white"
              allow="clipboard-write"
            />
          ) : (
            <div className="p-4 flex flex-col gap-4">
              <div className="rounded-xl bg-black/[0.04] p-3.5 text-sm leading-relaxed text-[#1A1F26]">
                {welcomeMessage ||
                  'Hi! How can I help you find a product or check your order today?'}
              </div>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: primaryColor }}
                >
                  <MessageCircle size={15} />
                  Chat on WhatsApp
                  <ExternalLink size={12} />
                </a>
              )}
              <p className="text-[10px] text-center opacity-45">
                Powered by Obey Business
              </p>
            </div>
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
