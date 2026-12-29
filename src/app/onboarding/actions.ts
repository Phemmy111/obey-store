'use server'

import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { queryOne } from '@/lib/db'
import { isValidSlug, normalizeSlug } from '@/lib/stores'

export interface OnboardingState {
  error?: string
}

export async function createStoreAction(
  _prevState: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const { userId } = await auth()
  if (!userId) {
    return { error: 'Please sign in to create your store.' }
  }

  const user = await currentUser()
  const rawName = String(formData.get('name') || '').trim()
  const rawSlug = String(formData.get('slug') || rawName)
  const tagline = String(formData.get('tagline') || '').trim() || null
  const whatsappNumber = String(formData.get('whatsappNumber') || '').trim() || null
  const primaryColor = String(formData.get('primaryColor') || '#111827').trim()
  const email =
    String(formData.get('email') || '').trim() ||
    user?.primaryEmailAddress?.emailAddress ||
    null

  if (!rawName || rawName.length < 2) {
    return { error: 'Please enter your business name.' }
  }

  const slug = normalizeSlug(rawSlug)
  if (!isValidSlug(slug)) {
    return {
      error:
        'Please choose a valid store subdomain (3–48 letters, numbers, or hyphens).',
    }
  }

  const existing = await queryOne<{ id: string }>(
    `SELECT id FROM public.stores WHERE slug = $1 LIMIT 1`,
    [slug]
  )
  if (existing) {
    return { error: `"${slug}" is already taken. Try another subdomain.` }
  }

  const store = await queryOne<{ id: string }>(
    `INSERT INTO public.stores (
      owner_id, slug, name, tagline, whatsapp_number, email, primary_color, template_id
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'bhetthy')
    RETURNING id`,
    [userId, slug, rawName, tagline, whatsappNumber, email, primaryColor]
  )

  if (!store) {
    return { error: 'Could not create your store right now. Please try again.' }
  }

  if (email) {
    await queryOne(
      `INSERT INTO public.admins (email, role, store_id)
       VALUES ($1, 'super_admin', $2)
       ON CONFLICT DO NOTHING`,
      [email, store.id]
    )
  }

  redirect('/admin')
}
