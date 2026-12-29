'use client'

import { ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/store/cart'

export function QuickAddButton({
  product,
  label = 'Add to Cart',
  className = '',
  style,
}: {
  product: any
  label?: string
  className?: string
  style?: React.CSSProperties
}) {
  const { addItem, setIsOpen } = useCartStore()

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const img =
      product.product_images?.find((x: any) => x.is_primary)?.url ||
      product.product_images?.[0]?.url ||
      ''
    addItem({
      id: product.id,
      name: product.name,
      price: product.price_kobo,
      image: img,
      quantity: 1,
      slug: product.slug,
    })
    setIsOpen(true)
  }

  return (
    <button type="button" onClick={handleAdd} className={className} style={style}>
      <ShoppingBag size={14} className="shrink-0" />
      <span>{label}</span>
    </button>
  )
}
