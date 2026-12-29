'use server'

import { query, queryOne } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { DEFAULT_CATEGORIES } from '@/lib/categories'
import { getCurrentAdminStore } from '@/lib/current-store'

export async function getAdminProducts() {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return []
    return await query(
      `SELECT p.*,
        json_build_object('id', c.id, 'name', c.name) AS categories,
        COALESCE(
          (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'is_primary', pi.is_primary, 'display_order', pi.display_order) ORDER BY pi.display_order ASC)
           FROM product_media pi WHERE pi.product_id = p.id),
          '[]'::json
        ) AS product_images
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.store_id = $1
      ORDER BY p.created_at DESC`,
      [store.id]
    )
  } catch (error) {
    console.error('Error fetching products:', error)
    return []
  }
}

export async function getAdminCategories() {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return []
    const rows = await query<{ id: string; slug: string; name: string }>(
      'SELECT * FROM categories WHERE store_id = $1 ORDER BY name ASC',
      [store.id]
    )
    const existingSlugs = new Set(rows.map((r) => r.slug))
    const missing = DEFAULT_CATEGORIES.filter((c) => !existingSlugs.has(c.slug))

    if (missing.length > 0) {
      for (const cat of missing) {
        await query(
          `INSERT INTO categories (store_id, name, slug, description, active)
           VALUES ($1, $2, $3, $4, true)
           ON CONFLICT (store_id, slug) DO NOTHING`,
          [store.id, cat.name, cat.slug, cat.description]
        )
      }
      return await query(
        'SELECT * FROM categories WHERE store_id = $1 ORDER BY name ASC',
        [store.id]
      )
    }

    return rows
  } catch {
    return []
  }
}

export async function saveProduct(productData: any, imageUrls: ({ url: string; is_primary?: boolean } | string)[]) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) throw new Error('Unauthorized: no store found for user')

    const baseSlug = String(productData.slug || productData.name || 'product')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'product'

    let uniqueSlug = baseSlug
    let suffix = 2
    while (true) {
      const existing = productData.id
        ? await queryOne<{ id: string }>(
            'SELECT id FROM products WHERE store_id = $1 AND slug = $2 AND id <> $3 LIMIT 1',
            [store.id, uniqueSlug, productData.id]
          )
        : await queryOne<{ id: string }>(
            'SELECT id FROM products WHERE store_id = $1 AND slug = $2 LIMIT 1',
            [store.id, uniqueSlug]
          )
      if (!existing) break
      uniqueSlug = `${baseSlug}-${suffix++}`
    }

    const productFields = {
      name: productData.name,
      slug: uniqueSlug,
      description: productData.description,
      price_kobo: Number(productData.price_kobo),
      compare_at_price_kobo: productData.compare_at_price_kobo ? Number(productData.compare_at_price_kobo) : null,
      category_id: productData.category_id || null,
      stock_quantity: Number(productData.stock_quantity || 0),
      is_active: Boolean(productData.is_active),
      is_featured: Boolean(productData.is_featured),
      sizes: JSON.stringify(Array.isArray(productData.sizes) ? productData.sizes : []),
      colors: JSON.stringify(Array.isArray(productData.colors) ? productData.colors : []),
      reference_media: JSON.stringify(Array.isArray(productData.reference_media) ? productData.reference_media : []),
    }

    let product: any = null
    if (productData.id) {
      product = await queryOne<any>(
        `UPDATE products SET
          name = $1, slug = $2, description = $3, price_kobo = $4, compare_at_price_kobo = $5,
          category_id = $6, stock_quantity = $7, is_active = $8, is_featured = $9,
          sizes = $10::jsonb, colors = $11::jsonb, reference_media = $12::jsonb,
          updated_at = NOW()
         WHERE id = $13 AND store_id = $14 RETURNING *`,
        [
          productFields.name, productFields.slug, productFields.description, productFields.price_kobo,
          productFields.compare_at_price_kobo, productFields.category_id, productFields.stock_quantity,
          productFields.is_active, productFields.is_featured,
          productFields.sizes, productFields.colors, productFields.reference_media,
          productData.id, store.id,
        ]
      )
    } else {
      product = await queryOne<any>(
        `INSERT INTO products (
          store_id, name, slug, description, price_kobo, compare_at_price_kobo,
          category_id, stock_quantity, is_active, is_featured,
          sizes, colors, reference_media
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13::jsonb) RETURNING *`,
        [
          store.id, productFields.name, productFields.slug, productFields.description, productFields.price_kobo,
          productFields.compare_at_price_kobo, productFields.category_id, productFields.stock_quantity,
          productFields.is_active, productFields.is_featured,
          productFields.sizes, productFields.colors, productFields.reference_media,
        ]
      )
    }

    if (!product) throw new Error('Failed to save product')

    if (imageUrls && imageUrls.length > 0) {
      await query('DELETE FROM product_media WHERE product_id = $1', [product.id])
      for (let idx = 0; idx < imageUrls.length; idx++) {
        const item = imageUrls[idx]
        const url = typeof item === 'string' ? item : item.url
        const isPrimary = typeof item === 'string' ? idx === 0 : Boolean(item.is_primary ?? idx === 0)
        await query(
          'INSERT INTO product_media (product_id, url, is_primary, display_order) VALUES ($1, $2, $3, $4)',
          [product.id, url, isPrimary, idx]
        )
      }
    }

    revalidatePath('/admin/products')
    revalidatePath('/shop')
    revalidatePath('/')
    return { success: true, product }
  } catch (error: any) {
    console.error('Error saving product:', error)
    return { success: false, error: error.message }
  }
}

export async function deleteProduct(productId: string) {
  try {
    await query('UPDATE order_items SET product_id = NULL WHERE product_id = $1', [productId])
    await query('DELETE FROM products WHERE id = $1', [productId])
    revalidatePath('/admin/products')
    revalidatePath('/shop')
    revalidatePath('/')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting product:', error)
    return { success: false, error: error.message }
  }
}
