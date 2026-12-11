// Dynamic robots.txt generation for Next.js App Router
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://bharatproperty.in';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/dashboard/',
          '/auth/',
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
