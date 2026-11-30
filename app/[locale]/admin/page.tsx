import Link from 'next/link';

const areas = [
  { href: '/it/admin/users', label: 'Utenti', desc: 'Gestione account e livelli di accesso (role).' },
  { href: '/it/admin/reports', label: 'Report', desc: 'Pubblicare, modificare, archiviare report e blocchi.' },
  { href: '/it/admin/indicators', label: 'Indicatori', desc: 'Caricare dataset, verificare valori, collegare fonti.' },
  { href: '/it/admin/sources', label: 'Fonti', desc: 'Directory fonti e categorie.' },
  { href: '/it/admin/ads', label: 'Ads e sponsor', desc: 'Attivare/disattivare slot pubblicitari e sponsor.' },
  { href: '/it/admin/analytics', label: 'Statistiche', desc: 'Registrazioni, pagine viste, audit log.' },
];

export default function AdminDashboard() {
  return (
    <main className="section">
      <div className="wrap">
        <h1>Amministrazione</h1>
        <p style={{ color: 'var(--muted)' }}>
          Accesso riservato al ruolo <code>admin</code> (gate UI + RLS). Ogni operazione è tracciata in <code>admin_audit_log</code>.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {areas.map((a) => (
            <Link key={a.href} href={a.href} style={{ textDecoration: 'none' }}>
              <div className="placeholder" style={{ height: '100%' }}>
                <h3 style={{ marginTop: 0 }}>{a.label}</h3>
                <p>{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
        <p style={{ color: 'var(--muted)', marginTop: 24 }}>
          TODO Fase 5: implementare le pagine admin con Route Handler dedicate (insert in admin_audit_log).
        </p>
      </div>
    </main>
  );
}
