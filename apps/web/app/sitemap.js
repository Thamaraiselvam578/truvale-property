// Dynamic sitemap.xml generator for Next.js App Router
import { apiClient } from '@/lib/api-client';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://bharatproperty.in';

export default async function sitemap() {
  const staticRoutes = [
    {
      url: `${APP_URL}`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${APP_URL}/properties`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${APP_URL}/about`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${APP_URL}/safety`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${APP_URL}/terms`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${APP_URL}/privacy`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${APP_URL}/report-abuse`,
      lastModified: new Date('2026-10-20'),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  let propertyRoutes = [];
  try {
    const res = await apiClient('/properties?limit=50');
    if (res?.data && Array.isArray(res.data)) {
      propertyRoutes = res.data.map((property) => ({
        url: `${APP_URL}/properties/${property.slug}`,
        lastModified: new Date(property.updatedAt || '2026-10-20'),
        changeFrequency: 'daily',
        priority: 0.8,
      }));
    }
  } catch {
    // If API is unreachable during build, fallback to static routes
  }

  return [...staticRoutes, ...propertyRoutes];
}
