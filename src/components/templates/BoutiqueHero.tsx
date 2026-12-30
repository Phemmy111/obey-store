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
    tagline?.trim() || 'Elevated essentials crafted to make every moment feel effortless.'
  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || `${storeName} · Signature Edit`,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `Effortless beauty,\n*unmistakably yours.*`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'Shop the Collection',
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
  const bgImage = !activeMedia && featuredImg ? featuredImg : null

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
      className="relative min-h-[72vh] sm:min-h-[78vh] flex items-end overflow-hidden text-white"
      style={{ backgroundColor: theme.darkBgColor }}
    >
      {/* Full-bleed background: configured slider media -> featured product image -> moving luxury gradient */}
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
        </>
      ) : bgImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bgImage}
            alt={storeName}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ animation: 'kenBurns 9s ease-out both' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full blur-3xl opacity-45"
            style={{
              background: `radial-gradient(circle, ${theme.primaryColor} 0%, transparent 70%)`,
              animation: 'meshDriftA 18s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 right-[5%] h-[540px] w-[540px] rounded-full blur-3xl opacity-40"
            style={{
              background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 70%)`,
              animation: 'meshDriftB 22s ease-in-out infinite',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/3 left-[42%] h-[380px] w-[380px] rounded-full blur-3xl opacity-25"
            style={{
              background: `radial-gradient(circle, ${theme.primaryColor} 0%, ${theme.accentColor} 45%, transparent 75%)`,
              animation: 'meshDriftC 26s ease-in-out infinite',
            }}
          />
        </>
      )}

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-12 sm:pb-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-semibold uppercase tracking-[0.2em]">
            <Sparkles size={12} style={{ color: theme.accentColor }} />
            <span>{current.eyebrow}</span>
          </div>

          <h1
            key={`fh-${active}`}
            className="font-display text-4xl sm:text-6xl lg:text-[4.5rem] font-normal tracking-[-0.02em] leading-[1.03]"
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

          <p className="text-sm sm:text-base text-white/80 max-w-lg leading-relaxed">
            {current.subtext}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-black bg-white hover:bg-white/90 transition-colors"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={15} />
            </Link>
            {current.cta2Label && current.cta2Href ? (
              <Link
                href={current.cta2Href}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-white/40 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                {current.cta2Label}
              </Link>
            ) : (
              <Link
                href={`${basePath}/shop`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-white/40 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                Explore All
              </Link>
            )}
          </div>
        </div>

        {/* Bottom-right slide controls */}
        {hasMultiple && (
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="h-1 rounded-full transition-all duration-300 cursor-pointer"
                  style={{
                    width: i === active ? 28 : 10,
                    backgroundColor: i === active ? theme.accentColor : 'rgba(255,255,255,0.4)',
                  }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-white/75 tabular-nums">
                0{active + 1} / 0{totalSlides}
              </span>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="w-10 h-10 rounded-full border border-white/30 bg-black/25 backdrop-blur-sm flex items-center justify-center hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="w-10 h-10 rounded-full border border-white/30 bg-black/25 backdrop-blur-sm flex items-center justify-center hover:bg-white hover:text-black transition-colors cursor-pointer"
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
