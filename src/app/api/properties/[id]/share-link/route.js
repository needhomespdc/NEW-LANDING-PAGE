import { NextResponse } from 'next/server'
import { getPropertyShareLinks } from '@/lib/api'
export async function GET(_request, { params }) {
  try {
    const links = await getPropertyShareLinks((await params).id)
    if (!links?.shareUrl && !links?.partnerShareUrl) return NextResponse.json({ error: 'Share link unavailable.' }, { status: 404 })
    return NextResponse.json(links, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Could not load property share link:', error.message)
    return NextResponse.json({ error: 'Share link unavailable.' }, { status: 502 })
  }
}
