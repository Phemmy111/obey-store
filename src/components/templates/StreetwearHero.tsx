'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { HeroSettings } from '@/lib/site-settings'
import type { ThemeSettings } from '@/lib/theme-presets'

interface StreetwearSlide {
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
    return { animation: `blurFadeIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'slide') {
    return { animation: `slideUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'zoom') {
    return { animation: `heroZoomIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  return { animation: `maskUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
}

function buildSlides(
  storeName: string,
  tagline: string | null | undefined,
  heroSettings: HeroSettings,
  basePath: string
): StreetwearSlide[] {
  const defaultSub = tagline?.trim() || 'LIMITED RUN. BUILT TO STAND OUT.'
  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || `OFFICIAL ${storeName}`,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `${storeName}\n*DROP 01*`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'SHOP THE DROP',
    ctaHref: `${basePath}${s.ctaHref?.trim() || heroSettings?.ctaHref?.trim() || '/shop'}`,
    cta2Label: s.cta2Label?.trim() || heroSettings?.cta2Label?.trim() || undefined,
    cta2Href:
      s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()
        ? `${basePath}${s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()}`
        : undefined,
  }))
}

export function StreetwearHero({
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
    <section
      className="relative text-white px-5 sm:px-8 py-20 md:py-28 lg:py-32 overflow-hidden border-b-4 border-black"
      style={{ backgroundColor: theme.darkBgColor }}
    >
      {/* Background: Configured media slider OR moving streetwear gradient mesh */}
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
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/35" />
        </>
      ) : (
        <>
          {/* Moving theme-tinted gradient orbs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-[480px] w-[480px] rounded-full blur-3xl opacity-45"
            style={{
              background: `radial-gradient(circle, ${theme.primaryColor} 0%, transparent 70%)`,
              animation: 'meshDriftA 16s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-[520px] w-[520px] rounded-full blur-3xl opacity-35"
            style={{
              background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 70%)`,
              animation: 'meshDriftB 20s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 left-[45%] h-[340px] w-[340px] rounded-full blur-3xl opacity-25"
            style={{
              background: `radial-gradient(circle, ${theme.primaryColor} 0%, ${theme.accentColor} 50%, transparent 75%)`,
              animation: 'meshDriftC 24s ease-in-out infinite',
            }}
          />
          {/* Subtle industrial grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          {/* Oversized background watermark */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-6 -right-4 text-[7rem] sm:text-[11rem] lg:text-[14rem] font-black uppercase tracking-tighter leading-none text-white/[0.04]"
          >
            {storeName.split(' ')[0]}
          </span>
        </>
      )}

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span
            className="inline-block text-[11px] font-black uppercase tracking-[0.25em] px-3 py-1 text-black"
            style={{ backgroundColor: theme.accentColor }}
          >
            {current.eyebrow}
          </span>
          {hasMultiple && (
            <span className="text-[11px] font-black tracking-[0.2em] text-white/60 tabular-nums">
              0{active + 1} / 0{totalSlides}
            </span>
          )}
        </div>

        <h1
          key={`sh-${active}`}
          className="text-5xl sm:text-7xl lg:text-[5.5rem] font-black uppercase tracking-tighter leading-[0.94] mb-6"
        >
          {current.headline
            .split('\n')
            .filter(Boolean)
            .map((line, lineIdx) => (
              <span key={lineIdx} className="block overflow-hidden">
                <span
                  className="block"
                  style={getHeadlineAnimation(heroSettings.animationStyle, lineIdx * 100)}
                >
                  {parseHeadlineLine(line).map((part, pIdx) =>
                    part.accent ? (
                      <em
                        key={pIdx}
                        className="not-italic"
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

        <p className="text-sm sm:text-base font-bold uppercase tracking-wider text-white/75 max-w-lg mb-8">
          {current.subtext}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={current.ctaHref}
            className="inline-flex items-center gap-2.5 px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white border-2 border-white hover:bg-white hover:text-black transition-colors"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <span>{current.ctaLabel}</span>
            <ArrowRight size={15} />
          </Link>
          {current.cta2Label && current.cta2Href && (
            <Link
              href={current.cta2Href}
              className="inline-flex items-center gap-2 px-7 py-4 text-xs font-black uppercase tracking-[0.2em] text-white border-2 border-white/40 hover:border-white hover:bg-white/10 transition-colors"
            >
              <span>{current.cta2Label}</span>
            </Link>
          )}
        </div>

        {/* Sharp brutalist slide controls */}
        {hasMultiple && (
          <div className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="p-2 border-2 border-white/30 hover:border-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="p-2 border-2 border-white/30 hover:border-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
            <div className="flex items-center gap-1.5 ml-2">
              {Array.from({ length: totalSlides }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="h-2 transition-all duration-300 cursor-pointer"
                  style={{
                    width: idx === active ? 32 : 10,
                    backgroundColor: idx === active ? theme.accentColor : 'rgba(255,255,255,0.3)',
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
