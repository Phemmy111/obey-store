'use client'

import { useEffect, useState } from 'react'
import type { CategoryMediaItem } from './types'

interface CategoryCardMediaProps {
  items?: CategoryMediaItem[]
  mediaUrl?: string
  isVideo?: boolean
  alt: string
  overlayClassName?: string
  imgClassName?: string
  intervalMs?: number
  showIndicators?: boolean
}

export function CategoryCardMedia({
  items,
  mediaUrl,
  isVideo,
  alt,
  overlayClassName = 'bg-gradient-to-t from-black/75 via-black/25 to-black/15',
  imgClassName = 'transition-transform duration-700 group-hover:scale-105',
  intervalMs = 4500,
  showIndicators = true,
}: CategoryCardMediaProps) {
  const slides: CategoryMediaItem[] =
    items && items.length > 0
      ? items
      : mediaUrl
        ? [{ url: mediaUrl, isVideo: Boolean(isVideo) }]
        : []

  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [slides.length, intervalMs])

  if (slides.length === 0) return null

  return (
    <>
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex
        const mediaClass = `absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } ${imgClassName}`

        return slide.isVideo ? (
          <video
            key={`${slide.url}-${idx}`}
            src={slide.url}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={alt}
            className={mediaClass}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${slide.url}-${idx}`}
            src={slide.url}
            alt={alt}
            className={mediaClass}
          />
        )
      })}
      <div className={`absolute inset-0 pointer-events-none ${overlayClassName}`} />
      {showIndicators && slides.length > 1 && (
        <div
          aria-hidden="true"
          className="absolute bottom-3 right-3 z-20 flex items-center gap-1 pointer-events-none"
        >
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </>
  )
}
