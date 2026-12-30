'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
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
    return { animation: `blurFadeIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'slide') {
    return { animation: `slideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  if (mode === 'zoom') {
    return { animation: `heroZoomIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
  }
  return { animation: `maskUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
}

function buildSlides(
  storeName: string,
  tagline: string | null | undefined,
  heroSettings: HeroSettings,
  basePath: string
): BoutiqueSlide[] {
  const defaultSub =
    tagline?.trim() || 'Timeless pieces chosen with quiet intention for the everyday.'
  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || `Maison ${storeName}`,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `Quiet luxury for\n*everyday living.*`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'Explore the Collection',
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

  useEffect(() => {
    if (!hasMultiple) return
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % totalSlides)
    }, 6500)
    return () => clearInterval(timer)
  }, [hasMultiple, totalSlides])

  const prev = () => setActive((i) => (i - 1 + totalSlides) % totalSlides)
  const next = () => setActive((i) => (i + 1) % totalSlides)

  return (
    <section
      className="relative overflow-hidden border-b border-black/10"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      {/* Subtle tonal wash — calm and classic, never loud */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-[12%] h-[460px] w-[460px] rounded-full blur-3xl opacity-20"
        style={{
          background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 72%)`,
          animation: 'meshDriftA 22s ease-in-out infinite',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 py-14 md:py-20 lg:py-24 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 space-y-7">
          <div className="flex items-center gap-4">
            <span className="block w-10 h-px bg-black/30" />
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] opacity-65">
              {current.eyebrow}
            </p>
          </div>

          <h1
            key={`bh-${active}`}
            className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-normal tracking-[-0.015em] leading-[1.08]"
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
                          style={{ color: theme.primaryColor }}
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

          <p className="text-[15px] sm:text-base opacity-65 max-w-md leading-[1.75] font-normal">
            {current.subtext}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-6">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-3 px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition-opacity hover:opacity-85"
              style={{ backgroundColor: theme.darkBgColor }}
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>

            {current.cta2Label && current.cta2Href ? (
              <Link
                href={current.cta2Href}
                className="text-[11px] font-semibold uppercase tracking-[0.22em] border-b border-black/40 pb-1 hover:opacity-65 transition-opacity"
              >
                {current.cta2Label}
              </Link>
            ) : (
              <Link
                href={`${basePath}/shop`}
                className="text-[11px] font-semibold uppercase tracking-[0.22em] border-b border-black/40 pb-1 hover:opacity-65 transition-opacity"
              >
                View Catalogue
              </Link>
            )}
          </div>

          {/* Quiet editorial slide controls */}
          {hasMultiple && (
            <div className="pt-8 border-t border-black/10 flex items-center justify-between max-w-md">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium tracking-[0.2em] tabular-nums">
                  0{active + 1}
                </span>
                <div className="w-24 h-px bg-black/15 relative overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${((active + 1) / totalSlides) * 100}%`,
                      backgroundColor: theme.darkBgColor,
                    }}
                  />
                </div>
                <span className="text-[11px] opacity-45 tracking-[0.2em] tabular-nums">
                  0{totalSlides}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous slide"
                  className="p-2 border border-black/15 hover:border-black/50 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={14} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next slide"
                  className="p-2 border border-black/15 hover:border-black/50 transition-colors cursor-pointer"
                >
                  <ChevronRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Classic Portrait Frame */}
        <div className="lg:col-span-5">
          <div className="relative p-2.5 border border-black/15 bg-white/50">
            <div
              className="relative aspect-[4/5] overflow-hidden"
              style={{ backgroundColor: theme.surfaceColor }}
            >
              {activeMedia ? (
                activeMedia.isVideo ? (
                  <video
                    key={activeMedia.url}
                    src={activeMedia.url}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={activeMedia.url}
                    src={activeMedia.url}
                    alt={current.headline.replace(/\*/g, '').replace(/\n/g, ' ')}
                    className="w-full h-full object-cover"
                    style={{ animation: 'kenBurns 7s ease-out both' }}
                  />
                )
              ) : featuredImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featuredImg}
                  alt={storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="relative w-full h-full flex flex-col items-center justify-center p-10 text-center"
                  style={{
                    background: `linear-gradient(160deg, ${theme.surfaceColor} 0%, ${theme.accentColor}14 100%)`,
                  }}
                >
                  <div className="absolute inset-5 border border-black/10 pointer-events-none" />
                  <p className="text-[10px] uppercase tracking-[0.35em] opacity-50 mb-4">
                    Est. · Collection
                  </p>
                  <p className="font-display text-5xl italic font-normal tracking-tight opacity-85">
                    {storeName.charAt(0).toUpperCase()}
                  </p>
                  <div className="w-8 h-px bg-black/25 my-5" />
                  <p className="font-display text-xl tracking-wide">{storeName}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
