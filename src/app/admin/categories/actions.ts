'use server'

import { query } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { DEFAULT_CATEGORIES } from '@/lib/categories'
import { getCurrentAdminStore } from '@/lib/current-store'

export async function saveCategory(categoryData: any) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    let result
    if (categoryData.id) {
      result = await query(
        `UPDATE categories SET name = $1, slug = $2, description = $3, active = $4
         WHERE id = $5 AND store_id = $6 RETURNING *`,
        [categoryData.name, categoryData.slug, categoryData.description, categoryData.active, categoryData.id, store.id]
      )
    } else {
      result = await query(
        `INSERT INTO categories (store_id, name, slug, description, active)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [store.id, categoryData.name, categoryData.slug, categoryData.description, categoryData.active]
      )
    }

    revalidatePath('/admin/categories')
    revalidatePath('/shop')
    revalidatePath('/')
    return { success: true, data: result }
  } catch (error: any) {
    console.error('Error saving category:', error)
    return { success: false, error: error.message }
  }
}

export async function deleteCategory(id: string) {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    await query('DELETE FROM categories WHERE id = $1 AND store_id = $2', [id, store.id])

    revalidatePath('/admin/categories')
    revalidatePath('/shop')
    revalidatePath('/')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting category:', error)
    return { success: false, error: error.message }
  }
}

export async function seedBhettyCategories() {
  try {
    const store = await getCurrentAdminStore()
    if (!store) return { success: false, error: 'Unauthorized: no store found for user' }

    for (const cat of DEFAULT_CATEGORIES) {
      await query(
        `INSERT INTO categories (store_id, name, slug, description, active)
         VALUES ($1, $2, $3, $4, true)
         ON CONFLICT (store_id, slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, active = true`,
        [store.id, cat.name, cat.slug, cat.description]
      )
    }
    revalidatePath('/admin/categories')
    revalidatePath('/shop')
    revalidatePath('/')
    return { success: true }
  } catch (error: any) {
    console.error('Error seeding categories:', error)
    return { success: false, error: error.message }
  }
}
