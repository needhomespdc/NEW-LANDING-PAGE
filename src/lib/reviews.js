// Live Google reviews via the Places API (New). Server-side only, cached for 24 hours.
const KEY = process.env.GOOGLE_PLACES_API_KEY
const PLACE = process.env.GOOGLE_PLACE_ID
const BASE = process.env.GOOGLE_PLACES_BASE_URL || 'https://places.googleapis.com'

// Shown only when Google is not configured (local development).
const sample = [
  { name: 'Izu Mbonu', rating: 4, text: 'I have heard stories of real estate companies dealing crookedly with their clients. But not NEEDHOMES. I can testify of their high-level trust and integrity, which is why I\'m a proud homeowner in one of their projects. In addition, their structure and finishing are top notch in quality.' },
  { name: 'Olamide Shonubi', rating: 5, text: 'A decent property developer with a solid reputation. I\'ve had dealings with them and the experience was worthwhile.' },
]

export async function getReviews() {
  if (!KEY || !PLACE) return { reviews: sample, summary: null }
  try {
    const res = await fetch(`${BASE}/v1/places/${PLACE}`, {
      headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      next: { revalidate: 86400 },
    })
    if (!res.ok) {
      const errorBody = await res.json().catch(() => null)
      throw new Error(errorBody?.error?.message || `HTTP ${res.status}`)
    }
    const d = await res.json()
    const reviews = (d.reviews ?? [])
      .filter(r => r.rating >= 4 && r.text?.text)
      .sort((a, b) => b.rating - a.rating || a.text.text.length - b.text.text.length)
      .slice(0, 2)
      .map(r => ({ name: r.authorAttribution?.displayName ?? 'Google user', rating: r.rating, text: r.text.text.trim(), url: r.authorAttribution?.uri }))
    const summary = d.rating ? { rating: Number(d.rating).toFixed(1), count: d.userRatingCount, url: d.googleMapsUri } : null
    return { reviews, summary }
  } catch (e) {
    // Keep the homepage usable when Google rejects a key or is temporarily unavailable.
    // A warning avoids triggering Next.js' development error overlay.
    console.warn('Google reviews unavailable; using fallback reviews:', e.message)
    return { reviews: sample, summary: null }
  }
}
