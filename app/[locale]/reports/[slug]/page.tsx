import { notFound } from 'next/navigation';

/**
 * Pagina report singolo. Lo slug è YYYY-MM-DD (compatibile legacy).
 * Il controllo di accesso è in RLS: una query diretta su un report
 * premium senza il ruolo richiesto restituisce 404/403, non il contenuto.
 */
export default async function ReportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <main className="section">
      <div className="wrap">
        <h1>Report {slug}</h1>
        <div className="placeholder">
          <p>
            TODO Fase 5: lettura da Supabase con RLS. Campi: titolo, data, periodo, categoria,
            sintesi pubblica, analisi completa (tier), grafici, fonti, allegati, livello di accesso.
          </p>
        </div>
      </div>
    </main>
  );
}
