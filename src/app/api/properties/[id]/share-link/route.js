import { NextResponse } from 'next/server'
import { getPropertyShareUrl } from '@/lib/api'
export async function GET(_request, { params }) {
  try {
    const shareUrl = await getPropertyShareUrl((await params).id)
    if (!shareUrl) return NextResponse.json({ error: 'Share link unavailable.' }, { status: 404 })
    return NextResponse.json({ shareUrl }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Could not load property share link:', error.message)
    return NextResponse.json({ error: 'Share link unavailable.' }, { status: 502 })
  }
}
