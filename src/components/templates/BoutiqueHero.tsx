'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import type { HeroSettings } from '@/lib/site-settings'
import type { ThemeSettings } from '@/lib/theme-presets'

interface BoutiqueSlide {
  eyebrow: string
  headline: string
  subtext: string
  ctaLabel: string
  ctaHref: string
  cta2Label?: string
  cta2Href?: string
}

interface HeadlinePart {
  text: string
  accent: boolean
}

function parseHeadlineLine(text: string): HeadlinePart[] {
  const parts: HeadlinePart[] = []
  const re = /\*([^*]+)\*/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), accent: false })
    parts.push({ text: m[1], accent: true })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), accent: false })
  return parts.length ? parts : [{ text, accent: false }]
}

function getHeadlineAnimation(style?: 'mask' | 'fade' | 'slide' | 'zoom', delayMs = 0): React.CSSProperties {
  const mode = style || 'mask'
  if (mode === 'fade') {
    return { animation: `blurFadeIn 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'slide') {
    return { animation: `slideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'zoom') {
    return { animation: `heroZoomIn 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  return { animation: `maskUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
}

function buildSlides(
  storeName: string,
  tagline: string | null | undefined,
  heroSettings: HeroSettings,
  basePath: string
): BoutiqueSlide[] {
  const defaultSub =
    tagline?.trim() || 'Handpicked favorites made to brighten your everyday.'
  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || storeName,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `Welcome to\n*${storeName}*`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'Explore Shop',
    ctaHref: `${basePath}${s.ctaHref?.trim() || heroSettings?.ctaHref?.trim() || '/shop'}`,
    cta2Label: s.cta2Label?.trim() || heroSettings?.cta2Label?.trim() || undefined,
    cta2Href:
      s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()
        ? `${basePath}${s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()}`
        : undefined,
  }))
}

export function BoutiqueHero({
  storeName,
  tagline,
  theme,
  heroSettings,
  sliderConfig,
  basePath,
}: {
  storeName: string
  tagline?: string | null
  theme: ThemeSettings
  heroSettings: HeroSettings
  sliderConfig?: any
  basePath: string
}) {
  const slides = buildSlides(storeName, tagline, heroSettings, basePath)
  const mediaSlides: Array<{ url: string; isVideo?: boolean }> = Array.isArray(sliderConfig?.media)
    ? sliderConfig.media.filter((m: any) => m?.url)
    : []
  const totalSlides = Math.max(slides.length, mediaSlides.length, 1)
  const [active, setActive] = useState(0)
  const hasMultiple = totalSlides > 1
  const current = slides[active % slides.length] ?? slides[0]
  const activeMedia = mediaSlides.length > 0 ? mediaSlides[active % mediaSlides.length] : null

  useEffect(() => {
    if (!hasMultiple) return
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % totalSlides)
    }, 6000)
    return () => clearInterval(timer)
  }, [hasMultiple, totalSlides])

  const prev = () => setActive((i) => (i - 1 + totalSlides) % totalSlides)
  const next = () => setActive((i) => (i + 1) % totalSlides)

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-6">
      <div
        className="relative rounded-[2rem] p-8 sm:p-14 md:p-16 text-center shadow-sm border border-black/5 overflow-hidden"
        style={{ backgroundColor: theme.surfaceColor }}
      >
        {/* Background: Configured media OR warm moving gradient mesh */}
        {activeMedia ? (
          <>
            {activeMedia.isVideo ? (
              <video
                key={activeMedia.url}
                src={activeMedia.url}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={activeMedia.url}
                src={activeMedia.url}
                alt={current.headline.replace(/\*/g, '').replace(/\n/g, ' ')}
                className="absolute inset-0 w-full h-full object-cover"
                style={{ animation: 'kenBurns 7s ease-out both' }}
              />
            )}
            <div className="absolute inset-0 bg-black/45" />
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-20 h-[360px] w-[360px] rounded-full blur-3xl opacity-30"
              style={{
                background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 70%)`,
                animation: 'meshDriftA 18s ease-in-out infinite',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -right-16 h-[400px] w-[400px] rounded-full blur-3xl opacity-25"
              style={{
                background: `radial-gradient(circle, ${theme.primaryColor} 0%, transparent 70%)`,
                animation: 'meshDriftB 22s ease-in-out infinite',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full blur-3xl opacity-15"
              style={{
                background: `radial-gradient(circle, ${theme.accentColor} 0%, ${theme.primaryColor} 50%, transparent 75%)`,
                animation: 'meshDriftC 26s ease-in-out infinite',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[1.5rem] border border-black/[0.06]"
            />
          </>
        )}

        <div className={`relative z-10 ${activeMedia ? 'text-white' : ''}`}>
          <span
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] mb-6 text-white shadow-sm"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <Sparkles size={12} />
            <span>{current.eyebrow}</span>
          </span>

          <h1
            key={`bh-${active}`}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] tracking-tight mb-5"
          >
            {current.headline
              .split('\n')
              .filter(Boolean)
              .map((line, lineIdx) => (
                <span key={lineIdx} className="block overflow-hidden">
                  <span
                    className="block"
                    style={getHeadlineAnimation(heroSettings.animationStyle, lineIdx * 110)}
                  >
                    {parseHeadlineLine(line).map((part, pIdx) =>
                      part.accent ? (
                        <em
                          key={pIdx}
                          className="italic font-semibold"
                          style={{ color: activeMedia ? theme.accentColor : theme.primaryColor }}
                        >
                          {part.text}
                        </em>
                      ) : (
                        <span key={pIdx}>{part.text}</span>
                      )
                    )}
                  </span>
                </span>
              ))}
          </h1>

          <p
            className={`text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-8 ${
              activeMedia ? 'text-white/85' : 'opacity-70'
            }`}
          >
            {current.subtext}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: activeMedia ? theme.primaryColor : theme.darkBgColor }}
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={15} />
            </Link>
            {current.cta2Label && current.cta2Href && (
              <Link
                href={current.cta2Href}
                className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold border transition-colors ${
                  activeMedia
                    ? 'border-white/40 text-white hover:bg-white/15'
                    : 'border-black/15 hover:border-black/40'
                }`}
              >
                {current.cta2Label}
              </Link>
            )}
          </div>

          {hasMultiple && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className={`p-2 rounded-full border transition-colors cursor-pointer ${
                  activeMedia
                    ? 'border-white/30 text-white hover:bg-white/20'
                    : 'border-black/15 hover:border-black/40'
                }`}
              >
                <ChevronLeft size={14} />
              </button>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      width: idx === active ? 26 : 8,
                      backgroundColor:
                        idx === active
                          ? activeMedia
                            ? theme.accentColor
                            : theme.primaryColor
                          : activeMedia
                            ? 'rgba(255,255,255,0.4)'
                            : 'rgba(0,0,0,0.16)',
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className={`p-2 rounded-full border transition-colors cursor-pointer ${
                  activeMedia
                    ? 'border-white/30 text-white hover:bg-white/20'
                    : 'border-black/15 hover:border-black/40'
                }`}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
