export interface StoreTemplate {
  id: string
  name: string
  description: string
  category: string
  badge?: string
  defaultPrimaryColor: string
}

export const STORE_TEMPLATES: StoreTemplate[] = [
  {
    id: 'bhetthy',
    name: 'Bhetthy Collection',
    description:
      'Editorial e-commerce storefront with hero sliders, category tiles, wishlist, reviews, and bank-transfer checkout.',
    category: 'Fashion & Retail',
    badge: 'Default',
    defaultPrimaryColor: '#111827',
  },
]

export function getTemplateById(id?: string | null): StoreTemplate {
  return (
    STORE_TEMPLATES.find((t) => t.id === id) || STORE_TEMPLATES[0]
  )
}
