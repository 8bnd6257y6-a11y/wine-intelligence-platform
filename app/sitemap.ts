import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { locales } from '@/lib/i18n';

/**
 * Sitemap dinamico: pagine statiche it/en + report pubblici dal DB.
 * I contenuti riservati (access_level != public) NON entrano nella sitemap.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const staticPaths = ['', '/market-data', '/reports', '/observatory', '/insights', '/fonti'];

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${base}/${locale}${p}`,
        alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
        changeFrequency: 'daily',
        priority: p === '' ? 1 : 0.8,
      });
    }
  }

  try {
    const supabase = await createClient();
    const { data: reports } = await supabase
      .from('reports')
      .select('slug, updated_at')
      .eq('status', 'published')
      .eq('access_level', 'public')
      .order('date', { ascending: false });

    for (const r of reports ?? []) {
      for (const locale of locales) {
        entries.push({
          url: `${base}/${locale}/reports/${r.slug}`,
          lastModified: r.updated_at,
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    }

    const { data: insights } = await supabase
      .from('insights')
      .select('slug, updated_at')
      .eq('status', 'published')
      .eq('access_level', 'public')
      .order('published_at', { ascending: false });

    for (const it of insights ?? []) {
      for (const locale of locales) {
        entries.push({
          url: `${base}/${locale}/insights/${it.slug}`,
          lastModified: it.updated_at,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
    }
  } catch {
    // DB non ancora configurato (build senza env): sitemap con sole pagine statiche
  }

  return entries;
}
