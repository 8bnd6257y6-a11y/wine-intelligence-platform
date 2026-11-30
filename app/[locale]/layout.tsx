import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import CookieBanner from '@/components/CookieBanner';
import { organizationJsonLd } from '@/lib/seo';
import { isLocale, locales, type Locale } from '@/lib/i18n';

export const metadata: Metadata = {
  title: {
    default: 'Wine Intelligence — Wine Market Intelligence Platform',
    template: '%s · Wine Intelligence',
  },
  description:
    'International wine market intelligence: data, reports, observatory and insights on the global wine sector.',
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale as Locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
