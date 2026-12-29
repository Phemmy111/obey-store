'use server'

import { query } from '@/lib/db'
import { auth, currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'

const SUPER_ADMINS = ['femiadeleke2020@gmail.com']

async function verifySuperAdmin() {
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress?.toLowerCase()
  if (!email || !SUPER_ADMINS.includes(email)) throw new Error('Only super admins can manage other admins.')
}

export async function getAdmins() {
  return await query('SELECT * FROM admins ORDER BY created_at DESC')
}

export async function addAdmin(email: string) {
  try {
    await verifySuperAdmin()
    await query('INSERT INTO admins (email) VALUES ($1)', [email.toLowerCase()])
    revalidatePath('/admin/admins')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function removeAdmin(email: string) {
  try {
    await verifySuperAdmin()
    await query('DELETE FROM admins WHERE email = $1', [email.toLowerCase()])
    revalidatePath('/admin/admins')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
