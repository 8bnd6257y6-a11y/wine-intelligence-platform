export const metadata = {
  title: 'Informativa cookie',
  robots: { index: true, follow: true },
};

export default function CookiePage() {
  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <h1>Informativa cookie</h1>
        <p style={{ color: 'var(--muted)' }}>⚠️ Bozza tecnica: da rivedere con il consulente legale.</p>
        <h2>Cookie tecnici (sempre attivi)</h2>
        <ul>
          <li>Sessione di autenticazione (gestita da Supabase, cookie <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code>).</li>
          <li>Preferenza di consenso (<code>wi-consent-v1</code> in localStorage).</li>
        </ul>
        <h2>Analytics (solo con consenso)</h2>
        <p>Conteggi aggregati di pagina salvati server-side in <code>analytics_events</code>: nessun cookie di tracciamento,
        nessun indirizzo IP memorizzato, nessun profilo utente. I dati aggregati non rientrano nel tracciamento cross-site.</p>
        <h2>Come gestire il consenso</h2>
        <p>Puoi revocare il consenso in qualsiasi momento dalla pagina <code>/account</code> (sezione privacy) o cancellando il consenso dal browser.</p>
      </div>
    </main>
  );
}
