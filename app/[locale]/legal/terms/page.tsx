export const metadata = {
  title: 'Termini di servizio',
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h1>Termini di servizio</h1>
        <p style={{ color: 'var(--muted)' }}>⚠️ Bozza tecnica: da rivedere con il consulente legale.</p>
        <h2>1. Servizio</h2>
        <p>Wine Intelligence fornisce analisi e dati sul mercato del vino a titolo informativo. I contenuti migrati dal sito
        legacy sono <strong>generati automaticamente</strong> e marcati <code>verified=false</code>: verificarli sulle fonti
        originali prima di decisioni commerciali.</p>
        <h2>2. Account</h2>
        <p>La registrazione è gratuita. L&apos;utente è responsabile della password. Livelli: visitatore, registered, premium (riservato a servizi futuri), admin.</p>
        <h2>3. Contenuti riservati</h2>
        <p>L&apos;accesso a report/allegati con <code>access_level</code> diverso da <code>public</code> è controllato lato server (RLS). Ogni tentativo di accesso non autorizzato è vietato.</p>
        <h2>4. Disponibilità</h2>
        <p>Servizio best-effort in fase di staging; nessun SLA garantito in questa fase.</p>
      </div>
    </main>
  );
}
