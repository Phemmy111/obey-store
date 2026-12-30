'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { HeroSettings } from '@/lib/site-settings'
import type { ThemeSettings } from '@/lib/theme-presets'

interface LuxurySlide {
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
    return { animation: `blurFadeIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'slide') {
    return { animation: `slideUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'zoom') {
    return { animation: `heroZoomIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  return { animation: `maskUp 0.85s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
}

function buildSlides(
  storeName: string,
  tagline: string | null | undefined,
  heroSettings: HeroSettings,
  basePath: string
): LuxurySlide[] {
  const defaultSub =
    tagline?.trim() || 'Timeless pieces crafted for presence, permanence, and quiet distinction.'
  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || `${storeName} · The Archive`,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `Timeless craft,\n*in shadow & light.*`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'Enter the Archive',
    ctaHref: `${basePath}${s.ctaHref?.trim() || heroSettings?.ctaHref?.trim() || '/shop'}`,
    cta2Label: s.cta2Label?.trim() || heroSettings?.cta2Label?.trim() || undefined,
    cta2Href:
      s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()
        ? `${basePath}${s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()}`
        : undefined,
  }))
}

export function LuxuryDarkHero({
  storeName,
  tagline,
  theme,
  heroSettings,
  sliderConfig,
  featuredImg,
  basePath,
}: {
  storeName: string
  tagline?: string | null
  theme: ThemeSettings
  heroSettings: HeroSettings
  sliderConfig?: any
  featuredImg?: string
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
  const bgImage = !activeMedia && featuredImg ? featuredImg : null

  useEffect(() => {
    if (!hasMultiple) return
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % totalSlides)
    }, 7000)
    return () => clearInterval(timer)
  }, [hasMultiple, totalSlides])

  const prev = () => setActive((i) => (i - 1 + totalSlides) % totalSlides)
  const next = () => setActive((i) => (i + 1) % totalSlides)

  return (
    <section
      className="relative min-h-[76vh] sm:min-h-[82vh] flex items-end overflow-hidden text-white"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      {/* Background: configured slider media -> featured product image -> dark moving gradient mesh */}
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
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={activeMedia.url}
              src={activeMedia.url}
              alt={current.headline.replace(/\*/g, '').replace(/\n/g, ' ')}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
              style={{ animation: 'kenBurns 8s ease-out both' }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
        </>
      ) : bgImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bgImage}
            alt={storeName}
            className="absolute inset-0 w-full h-full object-cover opacity-75"
            style={{ animation: 'kenBurns 10s ease-out both' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full blur-3xl opacity-35"
            style={{
              background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 70%)`,
              animation: 'meshDriftA 20s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 right-[4%] h-[560px] w-[560px] rounded-full blur-3xl opacity-30"
            style={{
              background: `radial-gradient(circle, ${theme.primaryColor} 0%, transparent 70%)`,
              animation: 'meshDriftB 24s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/3 left-[45%] h-[360px] w-[360px] rounded-full blur-3xl opacity-20"
            style={{
              background: `radial-gradient(circle, ${theme.accentColor} 0%, ${theme.primaryColor} 45%, transparent 75%)`,
              animation: 'meshDriftC 28s ease-in-out infinite',
            }}
          />
        </>
      )}

      {/* Subtle architectural hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 sm:inset-x-8 top-24 bottom-8 border-t border-white/10"
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-12 sm:pb-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-3">
            <span
              className="w-8 h-px"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span
              className="text-[10px] font-semibold uppercase tracking-[0.34em]"
              style={{ color: theme.accentColor }}
            >
              {current.eyebrow}
            </span>
          </div>

          <h1
            key={`ldh-${active}`}
            className="font-display text-4xl sm:text-6xl lg:text-[4.6rem] font-normal tracking-[-0.02em] leading-[1.03]"
          >
            {current.headline
              .split('\n')
              .filter(Boolean)
              .map((line, lineIdx) => (
                <span key={lineIdx} className="block overflow-hidden">
                  <span
                    className="block"
                    style={getHeadlineAnimation(heroSettings.animationStyle, lineIdx * 120)}
                  >
                    {parseHeadlineLine(line).map((part, pIdx) =>
                      part.accent ? (
                        <em
                          key={pIdx}
                          className="italic font-normal"
                          style={{ color: theme.accentColor }}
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

          <p className="text-sm sm:text-base text-white/70 max-w-lg leading-relaxed">
            {current.subtext}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-4">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-black transition-opacity hover:opacity-90"
              style={{ backgroundColor: theme.accentColor }}
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={14} />
            </Link>
            {current.cta2Label && current.cta2Href ? (
              <Link
                href={current.cta2Href}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/30 text-[11px] font-semibold uppercase tracking-[0.2em] text-white hover:bg-white hover:text-black transition-colors"
              >
                {current.cta2Label}
              </Link>
            ) : (
              <Link
                href={`${basePath}/shop`}
                className="text-[11px] font-semibold uppercase tracking-[0.22em] border-b border-white/40 pb-1 text-white/80 hover:text-white hover:border-white transition-colors"
              >
                Explore Archive
              </Link>
            )}
          </div>
        </div>

        {/* Bottom-right architectural slide controls */}
        {hasMultiple && (
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-2">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="h-px transition-all duration-300 cursor-pointer"
                  style={{
                    width: i === active ? 32 : 14,
                    backgroundColor: i === active ? theme.accentColor : 'rgba(255,255,255,0.35)',
                  }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.24em] text-white/70 tabular-nums">
                0{active + 1} / 0{totalSlides}
              </span>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="w-10 h-10 border border-white/25 bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="w-10 h-10 border border-white/25 bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
