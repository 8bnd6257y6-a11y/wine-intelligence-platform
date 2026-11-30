import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { articleJsonLd, buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('insights').select('title, excerpt').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (!data) return { title: 'Insight non trovato' };
  return buildMetadata({
    title: data.title,
    description: data.excerpt ?? data.title,
    locale: locale as Locale,
    path: `/insights/${slug}`,
  });
}

export default async function InsightPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const supabase = await createClient();
  // RLS filtra per tier: contenuto premium senza ruolo → null → 404
  const { data: insight } = await supabase
    .from('insights')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (!insight) notFound();

  const jsonLd = articleJsonLd({
    headline: insight.title,
    description: insight.excerpt ?? '',
    datePublished: insight.published_at ?? insight.created_at,
    path: `/insights/${slug}`,
    locale: locale as Locale,
  });

  return (
    <main className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap" style={{ maxWidth: 760 }}>
        <span className="badge">{insight.access_level}</span>
        <h1>{insight.title}</h1>
        {insight.excerpt && <p style={{ color: 'var(--muted)', fontSize: 18 }}>{insight.excerpt}</p>}
        {/* body_md renderizzato come testo semplice in questa fase; markdown renderer in Fase 6 */}
        <div style={{ whiteSpace: 'pre-wrap' }}>{insight.body_md ?? ''}</div>
      </div>
    </main>
  );
}
