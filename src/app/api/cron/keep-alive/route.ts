import { NextResponse } from 'next/server'
import { queryOne } from '@/lib/db'

export async function GET() {
  try {
    const row = await queryOne<{ count: string }>('SELECT COUNT(*)::text AS count FROM products')
    const count = Number(row?.count ?? 0)
    const now = new Date().toISOString()

    return NextResponse.json({
      success: true,
      pingedAt: now,
      productCount: count,
    })
  } catch (err: any) {
    console.error('[Keep-Alive] Error:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
