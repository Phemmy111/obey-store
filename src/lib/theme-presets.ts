export type LayoutTemplateId = 'editorial' | 'minimal' | 'streetwear' | 'boutique' | 'luxury-dark'
export type FontStyleId = 'editorial' | 'modern' | 'bold'
export type RadiusStyleId = 'sharp' | 'soft' | 'rounded'

export interface ColorPalettePreset {
  id: string
  name: string
  description: string
  primaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
  darkBgColor: string
}

export interface LayoutTemplatePreset {
  id: LayoutTemplateId
  name: string
  bestFor: string
  description: string
  fontStyle: FontStyleId
  radiusStyle: RadiusStyleId
  recommendedPaletteId: string
}

export interface ThemeSettings {
  paletteId: string
  primaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  textColor: string
  darkBgColor: string
  layoutId: LayoutTemplateId
  fontStyle: FontStyleId
  radiusStyle: RadiusStyleId
}

export const COLOR_PALETTE_PRESETS: ColorPalettePreset[] = [
  {
    id: 'default',
    name: 'Classic Obsidian & Gold',
    description: 'The default Obey Store look — warm ivory, rich obsidian, and metallic gold.',
    primaryColor: '#E85D75',
    accentColor: '#D4AF37',
    backgroundColor: '#FAF8F5',
    surfaceColor: '#FFFFFF',
    textColor: '#1A1F26',
    darkBgColor: '#1A1F26',
  },
  {
    id: 'monochrome',
    name: 'Minimal Monochrome',
    description: 'Timeless black, white, and cool stone for modern brands.',
    primaryColor: '#111111',
    accentColor: '#52525B',
    backgroundColor: '#FFFFFF',
    surfaceColor: '#F4F4F5',
    textColor: '#09090B',
    darkBgColor: '#09090B',
  },
  {
    id: 'terracotta',
    name: 'Warm Terracotta',
    description: 'Earthy clay, sand, and espresso — great for food, home, and crafts.',
    primaryColor: '#C2410C',
    accentColor: '#D97706',
    backgroundColor: '#FFFBEB',
    surfaceColor: '#FFFFFF',
    textColor: '#292524',
    darkBgColor: '#292524',
  },
  {
    id: 'oceanic',
    name: 'Oceanic Navy',
    description: 'Crisp navy, teal, and ice white — ideal for tech and electronics.',
    primaryColor: '#0F766E',
    accentColor: '#0284C7',
    backgroundColor: '#F8FAFC',
    surfaceColor: '#FFFFFF',
    textColor: '#0F172A',
    darkBgColor: '#0F172A',
  },
  {
    id: 'emerald',
    name: 'Emerald Luxe',
    description: 'Deep forest green and antique gold for premium & wellness brands.',
    primaryColor: '#047857',
    accentColor: '#B8882C',
    backgroundColor: '#F7FAF9',
    surfaceColor: '#FFFFFF',
    textColor: '#111827',
    darkBgColor: '#064E3B',
  },
  {
    id: 'royal',
    name: 'Royal Plum',
    description: 'Rich plum, soft lavender-white, and champagne accents.',
    primaryColor: '#7E22CE',
    accentColor: '#DB2777',
    backgroundColor: '#FAF5FF',
    surfaceColor: '#FFFFFF',
    textColor: '#1E1B4B',
    darkBgColor: '#1E1B4B',
  },
  {
    id: 'dark-gold',
    name: 'Midnight Dark',
    description: 'Sleek dark-mode storefront with glowing gold highlights.',
    primaryColor: '#D4AF37',
    accentColor: '#F59E0B',
    backgroundColor: '#0D0D0D',
    surfaceColor: '#171717',
    textColor: '#F5F5F4',
    darkBgColor: '#050505',
  },
]

export const LAYOUT_TEMPLATES: LayoutTemplatePreset[] = [
  {
    id: 'editorial',
    name: 'Classic Editorial',
    bestFor: 'Fashion, Jewelry & Lifestyle',
    description: 'Refined serif headings, balanced spacing, and timeless luxury polish.',
    fontStyle: 'editorial',
    radiusStyle: 'sharp',
    recommendedPaletteId: 'default',
  },
  {
    id: 'minimal',
    name: 'Modern Minimal',
    bestFor: 'Tech, Gadgets & Essentials',
    description: 'Clean sans-serif typography, airy grids, and crisp subtle borders.',
    fontStyle: 'modern',
    radiusStyle: 'soft',
    recommendedPaletteId: 'monochrome',
  },
  {
    id: 'streetwear',
    name: 'Bold Streetwear',
    bestFor: 'Sneakers, Apparel & Drops',
    description: 'High-contrast headlines, sharp edges, and energetic visual rhythm.',
    fontStyle: 'bold',
    radiusStyle: 'sharp',
    recommendedPaletteId: 'oceanic',
  },
  {
    id: 'boutique',
    name: 'Soft Boutique',
    bestFor: 'Beauty, Food & Gifts',
    description: 'Warm rounded cards, friendly typography, and inviting surfaces.',
    fontStyle: 'modern',
    radiusStyle: 'rounded',
    recommendedPaletteId: 'terracotta',
  },
  {
    id: 'luxury-dark',
    name: 'Luxury Dark',
    bestFor: 'Watches, Fragrances & Art',
    description: 'Dramatic dark canvas that makes product photography pop.',
    fontStyle: 'editorial',
    radiusStyle: 'sharp',
    recommendedPaletteId: 'dark-gold',
  },
]

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  paletteId: 'default',
  primaryColor: COLOR_PALETTE_PRESETS[0].primaryColor,
  accentColor: COLOR_PALETTE_PRESETS[0].accentColor,
  backgroundColor: COLOR_PALETTE_PRESETS[0].backgroundColor,
  surfaceColor: COLOR_PALETTE_PRESETS[0].surfaceColor,
  textColor: COLOR_PALETTE_PRESETS[0].textColor,
  darkBgColor: COLOR_PALETTE_PRESETS[0].darkBgColor,
  layoutId: 'editorial',
  fontStyle: 'editorial',
  radiusStyle: 'sharp',
}

export function getRadiusPx(radiusStyle: RadiusStyleId): string {
  if (radiusStyle === 'rounded') return '16px'
  if (radiusStyle === 'soft') return '8px'
  return '2px'
}
