import { query, queryOne } from '@/lib/db'
import { DEFAULT_CATEGORIES, mergeWithDefaultCategories } from '@/lib/categories'

export async function getCategories() {
  try {
    const rows = await query<any>('SELECT * FROM categories WHERE active = true ORDER BY name ASC')
    return mergeWithDefaultCategories(rows)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return DEFAULT_CATEGORIES
  }
}

export async function getProducts(categorySlug?: string, searchTerm?: string) {
  try {
    const params: unknown[] = []
    let where = 'WHERE p.is_active = true'

    if (searchTerm) {
      params.push(`%${searchTerm}%`)
      where += ` AND p.name ILIKE $${params.length}`
    }
    if (categorySlug) {
      params.push(categorySlug)
      where += ` AND c.slug = $${params.length}`
    }

    const rows = await query<any>(
      `SELECT p.*,
        json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) AS categories,
        COALESCE(
          (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'is_primary', pi.is_primary, 'display_order', pi.display_order) ORDER BY pi.display_order ASC)
           FROM product_media pi WHERE pi.product_id = p.id),
          '[]'::json
        ) AS product_images
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      ${where}
      ORDER BY p.created_at DESC`,
      params
    )
    return rows
  } catch (error) {
    console.error('Error fetching products:', error)
    return []
  }
}

export async function getProductBySlug(slug: string) {
  try {
    return await queryOne<any>(
      `SELECT p.*,
        json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) AS categories,
        COALESCE(
          (SELECT json_agg(json_build_object('id', pi.id, 'url', pi.url, 'is_primary', pi.is_primary, 'display_order', pi.display_order) ORDER BY pi.display_order ASC)
           FROM product_media pi WHERE pi.product_id = p.id),
          '[]'::json
        ) AS product_images
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.slug = $1 AND p.is_active = true
      LIMIT 1`,
      [slug]
    )
  } catch (error) {
    console.error('Error fetching product:', error)
    return null
  }
}

export async function getRelatedProducts(categorySlug: string, excludeSlug: string) {
  try {
    return await query<any>(
      `SELECT p.*,
        json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) AS categories,
        COALESCE(
          (SELECT json_agg(json_build_object('url', pi.url, 'is_primary', pi.is_primary))
           FROM product_media pi WHERE pi.product_id = p.id),
          '[]'::json
        ) AS product_images
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = true AND c.slug = $1 AND p.slug <> $2
      LIMIT 4`,
      [categorySlug, excludeSlug]
    )
  } catch (error) {
    console.error('Error fetching related products:', error)
    return []
  }
}

export async function getSliderConfig(targetPage: string) {
  try {
    const row = await queryOne<{ value: unknown }>(
      `SELECT value FROM settings WHERE key = 'media_sliders' LIMIT 1`
    )
    if (row && Array.isArray(row.value)) {
      return row.value.find((s: { targetPage?: string }) => s.targetPage === targetPage) || null
    }
    return null
  } catch (err) {
    console.error('Error fetching slider config:', err)
    return null
  }
}

export async function getAllSlidersConfig() {
  try {
    const row = await queryOne<{ value: unknown }>(
      `SELECT value FROM settings WHERE key = 'media_sliders' LIMIT 1`
    )
    if (row && Array.isArray(row.value)) {
      return row.value
    }
    return []
  } catch (err) {
    console.error('Error fetching all sliders config:', err)
    return []
  }
}
