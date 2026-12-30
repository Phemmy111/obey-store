'use server'

import { query } from '@/lib/db'
import { getCurrentAdminStore } from '@/lib/current-store'
import { auth, currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'

const SUPER_ADMINS = ['femiadeleke2020@gmail.com']

async function verifyStoreAdminManager() {
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')
  const [user, store] = await Promise.all([currentUser(), getCurrentAdminStore()])
  if (!store) throw new Error('Store not found.')
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase()
  const isOwner = store.owner_user_id === userId || (email && store.email?.toLowerCase() === email)
  const isSuper = Boolean(email && SUPER_ADMINS.includes(email))
  if (!isOwner && !isSuper) {
    throw new Error('Only the store owner can manage store admins.')
  }
  return { store, email }
}

export async function getAdmins() {
  const store = await getCurrentAdminStore()
  if (!store) return []
  try {
    return await query(
      'SELECT * FROM admins WHERE store_id = $1 ORDER BY created_at DESC',
      [store.id]
    )
  } catch {
    return []
  }
}

export async function addAdmin(email: string) {
  try {
    const { store } = await verifyStoreAdminManager()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) return { success: false, error: 'Email is required.' }
    await query(
      'INSERT INTO admins (email, store_id) VALUES ($1, $2)',
      [cleanEmail, store.id]
    )
    revalidatePath('/admin/admins')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function removeAdmin(email: string) {
  try {
    const { store } = await verifyStoreAdminManager()
    await query(
      'DELETE FROM admins WHERE email = $1 AND store_id = $2',
      [email.trim().toLowerCase(), store.id]
    )
    revalidatePath('/admin/admins')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
