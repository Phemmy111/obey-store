'use server'

import { auth, currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { query } from '@/lib/db'
import { isSuperAdminEmail, SUPER_ADMIN_STORE_COOKIE } from '@/lib/current-store'

async function assertSuperAdmin() {
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() || ''
  if (!isSuperAdminEmail(email)) {
    throw new Error('Forbidden: super-admin access required')
  }
}

export async function toggleStoreActiveAction(formData: FormData) {
  await assertSuperAdmin()
  const storeId = String(formData.get('storeId') || '')
  const nextActive = String(formData.get('nextActive') || '') === 'true'
  if (!storeId) return

  await query(
    `UPDATE public.stores SET is_active = $1, updated_at = NOW() WHERE id = $2`,
    [nextActive, storeId]
  )

  revalidatePath('/super-admin')
}

export async function enterStoreAdminAction(formData: FormData) {
  await assertSuperAdmin()
  const storeId = String(formData.get('storeId') || '').trim()
  if (!storeId) return

  const cookieStore = await cookies()
  cookieStore.set(SUPER_ADMIN_STORE_COOKIE, storeId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 4, // 4 hours
  })

  redirect('/admin')
}

export async function exitStoreAdminAction() {
  const cookieStore = await cookies()
  cookieStore.delete(SUPER_ADMIN_STORE_COOKIE)
  redirect('/super-admin')
}
