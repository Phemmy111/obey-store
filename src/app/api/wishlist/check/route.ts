import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { queryOne } from '@/lib/db'

export async function GET(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ wishlisted: false })

  const productId = request.nextUrl.searchParams.get('productId')
  if (!productId) return NextResponse.json({ wishlisted: false })

  const data = await queryOne(
    'SELECT id FROM wishlists WHERE user_id = $1 AND product_id = $2 LIMIT 1',
    [userId, productId]
  )

  return NextResponse.json({ wishlisted: !!data })
}
