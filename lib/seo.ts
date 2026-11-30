import type { Metadata } from 'next';
import { defaultLocale, type Locale } from './i18n';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** Metadata standard con canonical, hreflang it/en e Open Graph. */
export function buildMetadata({
  title,
  description,
  locale,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  locale: Locale;
  path: string; // es. /reports/2026-11-30 (senza locale)
  noindex?: boolean;
}): Metadata {
  const canonical = absoluteUrl(`/${locale}${path}`);
  const languages: Record<string, string> = {
    it: absoluteUrl(`/it${path}`),
    en: absoluteUrl(`/en${path}`),
    'x-default': absoluteUrl(`/${defaultLocale}${path}`),
  };
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, type: 'article', locale },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** JSON-LD (Organization / Article) — dati strutturati per la SEO. */
export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Wine Intelligence',
    url: SITE_URL,
    description: 'International wine market intelligence platform: data, reports, observatory and insights.',
  };
}

export function articleJsonLd({
  headline,
  description,
  datePublished,
  path,
  locale,
}: {
  headline: string;
  description: string;
  datePublished: string;
  path: string;
  locale: Locale;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    datePublished,
    url: absoluteUrl(`/${locale}${path}`),
    publisher: { '@type': 'Organization', name: 'Wine Intelligence', url: SITE_URL },
    inLanguage: locale,
  };
}
