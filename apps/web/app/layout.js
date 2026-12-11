import ThemeProvider from '@/components/providers/ThemeProvider';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://truevale.in';

export const metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'Truevale — India’s Premier Land & Property Exchange',
    template: '%s | Truevale',
  },
  description:
    'India-first verified land and property platform. Browse agricultural land, residential layouts, farm plots, and commercial parcels with direct land owner contacts and verified revenue records.',
  keywords: [
    'Truevale land',
    'land for sale India',
    'agricultural land Bengaluru',
    'residential plots Hyderabad',
    'farm land Chennai',
    'commercial land Pune',
    'direct land owners',
    'RERA registered layouts',
  ],
  authors: [{ name: 'Truevale Land Editorial & Trust Desk' }],
  creator: 'Truevale',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: APP_URL,
    siteName: 'Truevale',
    title: 'Truevale — India’s Premier Land & Property Exchange',
    description:
      'Search agricultural land, residential plots, and estates with verified revenue evidence and land owner direct contacts.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Truevale — Verified Land & Real Estate in India',
    description:
      'Search agricultural land, residential plots, and estates with verified revenue evidence and land owner direct contacts.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
