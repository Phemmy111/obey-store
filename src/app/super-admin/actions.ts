'use server'

import { auth, currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { query } from '@/lib/db'

const DEFAULT_SUPER_ADMINS = ['femiadeleke2020@gmail.com']

function getSuperAdminEmails(): string[] {
  const fromEnv = process.env.SUPER_ADMIN_EMAILS
  if (!fromEnv) return DEFAULT_SUPER_ADMINS
  return fromEnv
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

async function assertSuperAdmin() {
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase() || ''
  if (!email || !getSuperAdminEmails().includes(email)) {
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
