export const metadata = {
  title: 'Informativa privacy',
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h1>Informativa privacy</h1>
        <p style={{ color: 'var(--muted)' }}>
          ⚠️ Documento tecnico in bozza: richiede verifica legale prima della pubblicazione in produzione.
        </p>
        <h2>1. Titolare del trattamento</h2>
        <p>Wine Intelligence (progetto di Alberto Cugnetto PhD). Contatto: tramite il form di registrazione o l&apos;indirizzo published nel footer.</p>
        <h2>2. Dati raccolti</h2>
        <ul>
          <li><strong>Account</strong>: email, password (hash gestito da Supabase Auth), nome, preferenze lingua, ruolo.</li>
          <li><strong>Newsletter</strong>: email separata dalla registrazione, con double opt-in (<code>newsletter_subscribers</code>).</li>
          <li><strong>Consensi</strong>: tabella <code>consents</code> (newsletter / analytics / marketing separati).</li>
          <li><strong>Analytics</strong>: tabella <code>analytics_events</code> con solo pagina, lingua, country aggregato (da header CDN) e referrer — <strong>mai l&apos;indirizzo IP</strong>.</li>
          <li><strong>Audit admin</strong>: <code>admin_audit_log</code> con azione e target, dati minimi.</li>
        </ul>
        <h2>3. Base giuridica e finalità</h2>
        <ul>
          <li>Esecuzione del servizio (art. 6.1.b GDPR): account, accesso ai contenuti riservati.</li>
          <li>Consenso (art. 6.1.a): newsletter e analytics non tecnici.</li>
          <li>Legittimo interesse / sicurezza: rate limiting e audit di sicurezza.</li>
        </ul>
        <h2>4. I tuoi diritti</h2>
        <p>Accesso, rettifica, cancellazione, portabilità, opposizione e revoca del consenso in qualsiasi momento:
        cancellazione immediata dell&apos;account disponibile in <code>/account</code> (cascade su <code>profiles</code>),
        oppure richiesta al titolare. Conservazione limitée: i dati dell&apos;account sono conservati finché l&apos;account è attivo.</p>
        <h2>5. Sicurezza</h2>
        <p>HTTPS, Row Level Security sul database, rate limiting sulle rotte sensibili, nessuna credenziale nel codice sorgente,
        backup gestiti dal provider (Supabase) con point-in-time recovery.</p>
        <h2>6. Terze parti</h2>
        <p>Supabase (UE, hosting DB/auth), Vercel (hosting). Nessuna rete pubblicitaria esterna; gli analytics sono self-hosted/aggregati.</p>
      </div>
    </main>
  );
}
