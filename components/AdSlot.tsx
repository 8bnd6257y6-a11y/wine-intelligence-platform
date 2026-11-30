import { createClient } from '@/lib/supabase/server';

/**
 * Slot pubblicitario non invasivo: legge da `ad_slots` gli slot attivi per la
 * posizione richiesta. L'admin attiva/disattiva senza deploy.
 * Se nessuno slot è attivo non renderizza nulla.
 */
export default async function AdSlot({
  position,
}: {
  position: 'home_top' | 'home_sidebar' | 'report_inline' | 'reports_sidebar' | 'newsletter_banner' | 'observatory_sidebar';
}) {
  // In demo statica gli slot ads non existemo (niente DB): non renderizzare nulla.
  if (process.env.DEMO_EXPORT === '1') return null;
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data } = await supabase
    .from('ad_slots')
    .select('sponsor_name, image_url, link_url, alt_text')
    .eq('position', position)
    .eq('active', true)
    .lte('starts_at', today)
    .or(`ends_at.is.null,ends_at.gte.${today}`)
    .limit(1)
    .maybeSingle();

  if (!data) return null;

  return (
    <aside
      aria-label="Sponsor"
      style={{
        border: '1px solid var(--line)',
        borderRadius: 12,
        background: 'var(--paper)',
        padding: 16,
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
        Sponsor{data.sponsor_name ? ` · ${data.sponsor_name}` : ''}
      </div>
      <a href={data.link_url ?? '#'} target="_blank" rel="noopener sponsored nofollow">
        {data.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.image_url} alt={data.alt_text ?? data.sponsor_name ?? 'sponsor'} style={{ maxWidth: '100%', borderRadius: 8 }} />
        ) : (
          <span style={{ color: 'var(--wine)', fontWeight: 600 }}>{data.alt_text ?? data.sponsor_name}</span>
        )}
      </a>
    </aside>
  );
}
