'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import type { HeroSettings } from '@/lib/site-settings'
import type { ThemeSettings } from '@/lib/theme-presets'

interface MinimalHeroSlide {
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
): MinimalHeroSlide[] {
  const defaultSub =
    tagline?.trim() ||
    `Thoughtfully selected essentials from ${storeName} — stripped of excess, built to last.`

  const rawList =
    Array.isArray(heroSettings?.slides) && heroSettings.slides.length > 0
      ? heroSettings.slides
      : [heroSettings ?? {}]

  return rawList.map((s) => ({
    eyebrow: s.eyebrow?.trim() || heroSettings?.eyebrow?.trim() || `${storeName} · New Season`,
    headline: s.headline?.trim() || heroSettings?.headline?.trim() || `Objects made for\n*everyday clarity*.`,
    subtext: s.subtext?.trim() || heroSettings?.subtext?.trim() || defaultSub,
    ctaLabel: s.ctaLabel?.trim() || heroSettings?.ctaLabel?.trim() || 'Shop Collection',
    ctaHref: `${basePath}${s.ctaHref?.trim() || heroSettings?.ctaHref?.trim() || '/shop'}`,
    cta2Label: s.cta2Label?.trim() || heroSettings?.cta2Label?.trim() || undefined,
    cta2Href:
      s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()
        ? `${basePath}${s.cta2Href?.trim() || heroSettings?.cta2Href?.trim()}`
        : undefined,
  }))
}

export function MinimalHero({
  storeName,
  tagline,
  theme,
  heroSettings,
  sliderConfig,
  featured,
  featuredImg,
  productCount,
  categoryCount,
  basePath,
}: {
  storeName: string
  tagline?: string | null
  theme: ThemeSettings
  heroSettings: HeroSettings
  sliderConfig?: any
  featured: any
  featuredImg?: string
  productCount: number
  categoryCount: number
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
      className="relative overflow-hidden border-b border-black/10"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      {/* Subtle architectural grid overlay that fades toward the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 45%, #000 35%, transparent 100%)',
        }}
      />

      {/* Moving theme-tinted gradient mesh orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full blur-3xl opacity-35"
        style={{
          background: `radial-gradient(circle, ${theme.accentColor} 0%, transparent 70%)`,
          animation: 'meshDriftA 18s ease-in-out infinite',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 right-[6%] h-[500px] w-[500px] rounded-full blur-3xl opacity-30"
        style={{
          background: `radial-gradient(circle, ${theme.primaryColor} 0%, transparent 70%)`,
          animation: 'meshDriftB 22s ease-in-out infinite',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-[38%] h-[360px] w-[360px] rounded-full blur-3xl opacity-20"
        style={{
          background: `radial-gradient(circle, ${theme.accentColor} 0%, ${theme.primaryColor} 45%, transparent 75%)`,
          animation: 'meshDriftC 26s ease-in-out infinite',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-20 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-7">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: theme.accentColor }}
            />
            <span>{current.eyebrow}</span>
          </div>

          <h1
            key={`h-${active}`}
            className="text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.03em] leading-[1.06]"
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
                          className="not-italic font-semibold"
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

          <p className="text-base sm:text-[17px] opacity-65 max-w-md leading-relaxed font-normal">
            {current.subtext}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight size={15} />
            </Link>
            {current.cta2Label && current.cta2Href ? (
              <Link
                href={current.cta2Href}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium border border-black/15 hover:border-black/40 transition-colors"
              >
                <span>{current.cta2Label}</span>
              </Link>
            ) : (
              <Link
                href={`${basePath}/shop`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium border border-black/15 hover:border-black/40 transition-colors"
              >
                <span>All Products</span>
                <span className="text-xs opacity-50">({productCount})</span>
              </Link>
            )}
          </div>

          {/* Slide controls when store owner configured multiple hero slides or media */}
          {hasMultiple && (
            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      width: idx === active ? 28 : 8,
                      backgroundColor: idx === active ? theme.primaryColor : 'rgba(0,0,0,0.18)',
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous hero slide"
                  className="p-1.5 rounded-full border border-black/15 hover:border-black/40 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next hero slide"
                  className="p-1.5 rounded-full border border-black/15 hover:border-black/40 transition-colors cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-black/10 flex flex-wrap gap-x-8 gap-y-2 text-xs opacity-60">
            <span>{productCount > 0 ? `${productCount}+ Curated Items` : 'Curated Catalog'}</span>
            <span>{categoryCount > 0 ? `${categoryCount} Categories` : 'Direct Checkout'}</span>
            <span>Nationwide Delivery</span>
          </div>
        </div>

        {/* Right Featured Frame — prioritizes configured homepage sliderConfig.media */}
        <div className="lg:col-span-6">
          <div
            className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-2xl overflow-hidden border border-black/10 group"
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
                  alt={current.headline.replace(/\n/g, ' ')}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              )
            ) : featuredImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredImg}
                alt={featured?.name || storeName}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div
                className="relative w-full h-full flex flex-col items-center justify-center p-10 text-center overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 30% 25%, ${theme.accentColor}22 0%, transparent 55%), radial-gradient(circle at 75% 80%, ${theme.primaryColor}20 0%, transparent 60%), ${theme.surfaceColor}`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute w-72 h-72 rounded-full border border-black/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute w-52 h-52 rounded-full border border-black/10"
                />
                <div
                  className="relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-semibold shadow-sm mb-5"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {storeName.charAt(0).toUpperCase()}
                </div>
                <p className="relative z-10 text-2xl sm:text-3xl font-semibold tracking-tight">
                  {storeName}
                </p>
                <p className="relative z-10 text-[11px] font-medium uppercase tracking-[0.26em] opacity-50 mt-2.5">
                  Curated Collection
                </p>
              </div>
            )}

            {featured && !activeMedia && (
              <Link
                href={`${basePath}/shop/${featured.slug}`}
                className="absolute bottom-4 left-4 right-4 sm:left-5 sm:right-5 rounded-xl border border-black/10 px-4 py-3.5 flex items-center justify-between gap-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
                style={{ backgroundColor: 'rgba(255,255,255,0.88)', color: '#111111' }}
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/50">
                    Featured
                  </p>
                  <p className="text-sm font-medium truncate">{featured.name}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold tabular-nums">
                    {formatPrice(featured.price_kobo)}
                  </span>
                  <span className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center">
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
