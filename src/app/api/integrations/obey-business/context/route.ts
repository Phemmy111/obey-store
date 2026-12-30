import { NextRequest, NextResponse } from 'next/server'
import { getStoreBySlug } from '@/lib/stores'
import { buildStoreContext, verifyIntegrationSecret } from '@/lib/obey-business'

export async function GET(req: NextRequest) {
  if (!verifyIntegrationSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const slug = req.nextUrl.searchParams.get('store')?.trim().toLowerCase()
  if (!slug) {
    return NextResponse.json({ error: 'Missing store parameter' }, { status: 400 })
  }

  const store = await getStoreBySlug(slug)
  if (!store) {
    return NextResponse.json({ error: 'Store not found' }, { status: 404 })
  }

  const context = await buildStoreContext(store)
  return NextResponse.json(context)
}
