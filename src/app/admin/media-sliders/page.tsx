import { getMediaSliders } from './actions'
import { SliderManagerClient } from '@/components/admin/SliderManagerClient'
import { getCurrentAdminStore } from '@/lib/current-store'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function MediaSlidersPage() {
  const [initialSliders, store] = await Promise.all([
    getMediaSliders(),
    getCurrentAdminStore(),
  ])

  let categories: any[] = []
  if (store) {
    try {
      categories = await query(
        'SELECT * FROM categories WHERE store_id = $1 ORDER BY name ASC',
        [store.id]
      )
    } catch (error) {
      console.error('Error fetching store categories for media sliders:', error)
    }
  }

  // Ensure initialSliders is an array (JSONB might return null or empty object if unset)
  const safeSliders = Array.isArray(initialSliders) ? initialSliders : []

  return <SliderManagerClient initialSliders={safeSliders} categories={categories} />
}
