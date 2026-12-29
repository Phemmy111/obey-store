import { NextRequest, NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

export async function POST(req: NextRequest) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim()
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()

    const missing = [
      !cloudName && 'CLOUDINARY_CLOUD_NAME',
      !apiKey && 'CLOUDINARY_API_KEY',
      !apiSecret && 'CLOUDINARY_API_SECRET',
    ].filter(Boolean)

    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing Cloudinary env var(s): ${missing.join(', ')}` },
        { status: 500 }
      )
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    })

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string | null) || 'bhetthy-collection'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'auto' },
        (error, res) => {
          if (error || !res) return reject(error || new Error('Upload failed'))
          resolve({ secure_url: res.secure_url, public_id: res.public_id })
        }
      )
      stream.end(buffer)
    })

    return NextResponse.json({ url: result.secure_url, public_id: result.public_id })
  } catch (err: any) {
    console.error('Cloudinary upload error:', err)
    const message =
      err?.message ||
      err?.error?.message ||
      (typeof err === 'string' ? err : 'Upload failed')
    return NextResponse.json(
      { error: message },
      { status: err?.http_code || 500 }
    )
  }
}
