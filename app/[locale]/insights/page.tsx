import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Intelligence Insights',
    description: 'Approfondimenti, analisi e interpretazione dei fenomeni del mercato del vino.',
    locale: locale as Locale,
    path: '/insights',
  });
}

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  let items: any[] = [];
  try {
    const supabase = await createClient();
    // RLS: solo published e accessibili al tier corrente
    const { data } = await supabase
      .from('insights')
      .select('slug, title, excerpt, cover_url, access_level, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    items = data ?? [];
  } catch {}

  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Intelligence Insights</h1>
        <p style={{ color: 'var(--muted)' }}>
          Area editoriale: approfondimenti sui fenomeni di mercato, collegati ai dati di Market Data e ai Report.
        </p>
        {items.length === 0 ? (
          <div className="placeholder">
            <p>Nessun insight pubblicato. I primi contenuti editoriali arrivano con la Fase 6 (contenuti dal legacy + nuovi approfondimenti).</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {items.map((it) => (
              <Link key={it.slug} href={`/${locale}/insights/${it.slug}`} style={{ textDecoration: 'none' }}>
                <div className="placeholder">
                  <strong style={{ color: 'var(--ink)' }}>{it.title}</strong>
                  {it.access_level !== 'public' && <span className="badge" style={{ marginLeft: 8 }}>{it.access_level}</span>}
                  {it.excerpt && <p style={{ marginBottom: 0 }}>{it.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
