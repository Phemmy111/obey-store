export interface DefaultCategory {
  id: string
  name: string
  slug: string
  description: string
  active: boolean
}

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  {
    id: 'default-male-wears',
    name: 'Male Wears',
    slug: 'male-wears',
    description: 'Tees, shirts, two-piece sets, and tailored fits for men.',
    active: true,
  },
  {
    id: 'default-female-wears',
    name: 'Female Wears',
    slug: 'female-wears',
    description: 'Dresses, tops, two-piece sets, and chic outfits for women.',
    active: true,
  },
  {
    id: 'default-shoes',
    name: 'Shoes',
    slug: 'shoes',
    description: 'Heels, sneakers, loafers, and statement footwear.',
    active: true,
  },
  {
    id: 'default-bags',
    name: 'Bags',
    slug: 'bags',
    description: 'Handbags, totes, crossbody bags, and clutches.',
    active: true,
  },
  {
    id: 'default-accessories',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Sunglasses, wristwatches, belts, and finishing touches.',
    active: true,
  },
]

export function mergeWithDefaultCategories<T extends { slug: string }>(dbCategories: T[]): (T | DefaultCategory)[] {
  const existingSlugs = new Set(dbCategories.map((c) => c.slug))
  const missingDefaults = DEFAULT_CATEGORIES.filter((c) => !existingSlugs.has(c.slug))
  return [...dbCategories, ...missingDefaults]
}
