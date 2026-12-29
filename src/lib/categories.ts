export interface DefaultCategory {
  id: string
  name: string
  slug: string
  description: string
  active: boolean
}

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  {
    id: 'default-general',
    name: 'General',
    slug: 'general',
    description: 'Featured products and everyday essentials from our store.',
    active: true,
  },
]

export function mergeWithDefaultCategories<T extends { slug: string }>(
  dbCategories: T[]
): (T | DefaultCategory)[] {
  if (dbCategories.length > 0) return dbCategories
  return DEFAULT_CATEGORIES
}
