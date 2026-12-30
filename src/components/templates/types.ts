import type { Store } from '@/lib/stores'
import type { HeroSettings, SiteContactSettings } from '@/lib/site-settings'
import type { LayoutTemplateId, ThemeSettings } from '@/lib/theme-presets'

export interface CategoryMediaItem {
  url: string
  isVideo?: boolean
}

export interface TemplateCategory {
  name: string
  slug: string
  description?: string | null
  mediaUrl?: string
  isVideo?: boolean
  mediaItems?: CategoryMediaItem[]
}

export interface TemplateHeaderProps {
  layoutId: LayoutTemplateId
  storeName: string
  logoUrl?: string | null
  primaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
  darkBgColor: string
  categories: { name: string; slug: string }[]
  basePath: string
}

export interface TemplateHomeProps {
  store: Store
  theme: ThemeSettings
  heroSettings: HeroSettings
  sliderConfig: any
  categories: TemplateCategory[]
  products: any[]
  contact: SiteContactSettings
  basePath: string
}
