import { notFound } from 'next/navigation'
import PropertyDetail from '@/views/PropertyDetail'
import { getProperties, getProperty } from '@/lib/api'
import { imgSrc } from '@/data/properties'
import { SITE, socialImage } from '@/lib/seo'

export async function generateStaticParams() {
  return (await getProperties()).map(property => ({ slug: property.slug }))
}

export async function generateMetadata({ params }) {
  const property = await getProperty((await params).slug)
  if (!property) return { title: 'Property not found | NeedHomes', robots: { index: false } }

  const title = `${property.name} | Property Hub | NeedHomes`
  const description = (property.description || `${property.name} in ${property.loc}. ${property.type} opportunity on the NeedHomes Property Hub.`).slice(0, 160)
  const url = `${SITE}/property-hub/${property.slug}`
  const source = imgSrc(property)
  const image = source.startsWith('http') ? source : SITE + source

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    openGraph: {
      title,
      description,
      url,
      siteName: 'NeedHomes',
      locale: 'en_NG',
      type: 'website',
      images: [socialImage(image, `${property.name} property in ${property.loc}`)],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function Page({ params }) {
  const property = await getProperty((await params).slug)
  if (!property) notFound()

  const source = imgSrc(property)
  const image = source.startsWith('http') ? source : SITE + source
  const url = `${SITE}/property-hub/${property.slug}`
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: property.name,
    description: property.description || `${property.type} property opportunity in ${property.loc}`,
    image: [image],
    url,
    category: property.kind || property.type,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'NGN',
      ...(property.minInvestment != null && { price: property.minInvestment }),
      availability: property.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <PropertyDetail property={property} />
    </>
  )
}