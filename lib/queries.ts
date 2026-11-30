import { createClient } from '@/lib/supabase/server';
import demoReports from '@/data/demo/reports.json';
import demoIndicators from '@/data/demo/indicators.json';
import demoSources from '@/data/demo/sources.json';

/**
 * Query lato server. In produzione leggono Supabase (anon key + RLS: solo le righe
 * che il ruolo corrente può vedere). In DEMO (NEXT_PUBLIC_DEMO_MODE=true, build
 * statica su GitHub Pages) leggono i JSON baked-in in data/demo/.
 */

const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

export type ReportSummary = {
  slug: string;
  title: string;
  date: string;
  area: string | null;
  category: string | null;
  summary: string | null;
  cover_url: string | null;
  access_level: string;
};

export async function getLatestReports(limit = 5): Promise<ReportSummary[]> {
  if (DEMO) {
    return (demoReports as unknown as ReportSummary[])
      .filter((r) => r.access_level === 'public')
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('reports')
      .select('slug, title, date, area, category, summary, cover_url, access_level')
      .eq('status', 'published')
      .order('date', { ascending: false })
      .limit(limit);
    return (data ?? []) as ReportSummary[];
  } catch {
    return [];
  }
}

export async function getReportsPage(params: { q?: string; category?: string }): Promise<ReportSummary[]> {
  if (DEMO) {
    let rows = (demoReports as unknown as ReportSummary[]).filter((r) => r.access_level === 'public');
    if (params.q) rows = rows.filter((r) => r.title.toLowerCase().includes(params.q!.toLowerCase()));
    if (params.category) rows = rows.filter((r) => r.category === params.category);
    return rows.sort((a, b) => b.date.localeCompare(a.date));
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from('reports')
      .select('slug, title, date, area, category, summary, cover_url, access_level')
      .eq('status', 'published')
      .order('date', { ascending: false });
    if (params.q) query = query.ilike('title', `%${params.q}%`);
    if (params.category) query = query.eq('category', params.category);
    const { data } = await query;
    return (data ?? []) as ReportSummary[];
  } catch {
    return [];
  }
}

export async function getReportBySlug(slug: string): Promise<any | null> {
  if (DEMO) {
    const r = (demoReports as unknown as any[]).find((x) => x.slug === slug && x.access_level === 'public');
    return r ?? null;
  }
  try {
    const supabase = await createClient();
    // RLS: se il report non è published o il tier non basta, qui arriva null → 404
    const { data: report } = await supabase
      .from('reports')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    if (!report) return null;
    const { data: blocks } = await supabase
      .from('report_blocks')
      .select('*')
      .eq('report_id', report.id)
      .order('position', { ascending: true });
    return { ...(report as Record<string, unknown>), blocks: (blocks ?? []) as Record<string, unknown>[] };
  } catch {
    return null;
  }
}

export async function getSources() {
  if (DEMO) return demoSources as unknown as { slug: string; name: string; url: string; category: string; description: string | null; logo_url: string | null }[];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('sources')
      .select('slug, name, url, category, description, logo_url')
      .eq('active', true)
      .order('category', { ascending: true })
      .order('name', { ascending: true });
    return (data ?? []) as { slug: string; name: string; url: string; category: string; description: string | null; logo_url: string | null }[];
  } catch {
    return [];
  }
}

export async function getInsights(): Promise<any[]> {
  if (DEMO) return []; // nessun insight statico in demo
  try {
    const supabase = await createClient();
    // RLS: solo published e accessibili al tier corrente
    const { data } = await supabase
      .from('insights')
      .select('slug, title, excerpt, cover_url, access_level, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getInsightBySlug(slug: string): Promise<any | null> {
  if (DEMO) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('insights')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    return data ?? null;
  } catch {
    return null;
  }
}

export type IndicatorRow = {
  indicator_key: string;
  label: string;
  date: string;
  value: number | null;
  unit: string | null;
  country: string | null;
  category: string | null;
};

export async function getIndicators(): Promise<IndicatorRow[]> {
  if (DEMO) return demoIndicators as unknown as IndicatorRow[];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('indicators')
      .select('indicator_key, label, date, value, unit, country, category')
      .order('date', { ascending: true });
    return (data ?? []) as IndicatorRow[];
  } catch {
    return [];
  }
}
