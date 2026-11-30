import { createClient } from '@/lib/supabase/server';

/**
 * Query lato server verso Supabase. L'anon key + RLS fanno sì che vengano
 * restituite SOLO le righe che il ruolo corrente può vedere: le query qui
 * sono sicure di default (niente bypass della sicurezza lato client).
 */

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
