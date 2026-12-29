'use server'

import { query } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { DEFAULT_CATEGORIES } from '@/lib/categories'

export async function saveCategory(categoryData: any) {
  try {
    let result
    if (categoryData.id) {
      result = await query(
        `UPDATE categories SET name = $1, slug = $2, description = $3, active = $4
         WHERE id = $5 RETURNING *`,
        [categoryData.name, categoryData.slug, categoryData.description, categoryData.active, categoryData.id]
      )
    } else {
      result = await query(
        `INSERT INTO categories (name, slug, description, active)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [categoryData.name, categoryData.slug, categoryData.description, categoryData.active]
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
    await query('DELETE FROM categories WHERE id = $1', [id])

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
    for (const cat of DEFAULT_CATEGORIES) {
      await query(
        `INSERT INTO categories (name, slug, description, active)
         VALUES ($1, $2, $3, true)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, active = true`,
        [cat.name, cat.slug, cat.description]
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
