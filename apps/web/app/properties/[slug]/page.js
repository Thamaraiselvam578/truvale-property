import React, { Suspense } from 'react';
import PropertyDetailClient from './PropertyDetailClient';
import { PropertyCardSkeleton } from '@/components/feedback/LoadingSkeleton';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://bharatproperty.in';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function fetchProperty(slug) {
  try {
    const res = await fetch(`${API_URL}/properties/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const property = slug ? await fetchProperty(slug) : null;

  if (!property) {
    return {
      title: 'Property Details | Bharat Property',
      description: 'Explore verified residential and commercial properties with transparent RERA compliance on Bharat Property.',
    };
  }

  const bhk = property.bedrooms ? `${property.bedrooms} BHK ` : '';
  const purpose = property.purpose === 'RENT' ? 'For Rent' : 'For Sale';
  const priceStr = property.price ? `₹${Number(property.price).toLocaleString('en-IN')}` : '';
  const title = `${property.title} | ${property.locality}, ${property.city} | Bharat Property`;
  const description = `${purpose}: ${bhk}${property.category} in ${property.locality}, ${property.city}. Price: ${priceStr}. RERA & ownership evidence verified.`;
  const imageUrl = property.images && property.images.length > 0 ? property.images[0].url : `${APP_URL}/og-default.jpg`;

  return {
    title,
    description,
    alternates: {
      canonical: `${APP_URL}/properties/${property.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${APP_URL}/properties/${property.slug}`,
      siteName: 'Bharat Property',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: property.title,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PropertyDetailPage({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;
  const property = slug ? await fetchProperty(slug) : null;

  const jsonLd = property
    ? {
        '@context': 'https://schema.org',
        '@type': 'RealEstateListing',
        name: property.title,
        description: property.description,
        url: `${APP_URL}/properties/${property.slug}`,
        datePosted: property.createdAt,
        image: property.images?.map((img) => img.url) || [],
        offers: {
          '@type': 'Offer',
          price: property.price,
          priceCurrency: 'INR',
          businessFunction:
            property.purpose === 'RENT'
              ? 'http://purl.org/goodrelations/v1#LeaseOut'
              : 'http://purl.org/goodrelations/v1#Sell',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: property.locality,
          addressRegion: property.state,
          addressCountry: 'IN',
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Suspense fallback={<PropertyCardSkeleton />}>
        <PropertyDetailClient params={params} />
      </Suspense>
    </>
  );
}
