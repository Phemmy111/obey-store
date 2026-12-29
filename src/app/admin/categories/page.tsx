import { query } from '@/lib/db'
import CategoryManagerClient from '@/components/admin/CategoryManagerClient'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'

export default async function AdminCategoriesPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  let categories: any[] = []
  try {
    categories = await query('SELECT * FROM categories ORDER BY created_at DESC')
  } catch (error) {
    console.error('Error fetching categories:', error)
  }

  return (
    <div className="py-6 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Category Management</h1>
        <p className="text-gray-600">Create, update, and manage your product categories.</p>
      </div>

      <CategoryManagerClient initialCategories={categories || []} />
    </div>
  )
}
