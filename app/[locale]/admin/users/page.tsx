import { createClient } from '@/lib/supabase/server';
import { setUserRole } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const supabase = await createClient();
  // RLS admin: vede tutti i profili
  const { data: users } = await supabase
    .from('profiles')
    .select('id, full_name, role, locale, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  const { data: subs } = await supabase
    .from('newsletter_subscribers')
    .select('id', { count: 'exact', head: true });

  return (
    <main className="section">
      <div className="wrap">
        <h1>Utenti</h1>
        <p style={{ color: 'var(--muted)' }}>
          {users?.length ?? 0} profili registrati · {subs?.length ?? 0} iscritti newsletter (double opt-in)
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--paper)' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
                <th style={{ padding: 10 }}>Nome</th>
                <th style={{ padding: 10 }}>ID</th>
                <th style={{ padding: 10 }}>Ruolo</th>
                <th style={{ padding: 10 }}>Lingua</th>
                <th style={{ padding: 10 }}>Registrato</th>
                <th style={{ padding: 10 }}>Azione</th>
              </tr>
            </thead>
            <tbody>
              {(users ?? []).map((u: any) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: 10 }}>{u.full_name ?? '—'}</td>
                  <td style={{ padding: 10, fontSize: 12 }}>{u.id.slice(0, 8)}…</td>
                  <td style={{ padding: 10 }}><span className="badge">{u.role}</span></td>
                  <td style={{ padding: 10 }}>{u.locale}</td>
                  <td style={{ padding: 10 }}>{String(u.created_at).slice(0, 10)}</td>
                  <td style={{ padding: 10 }}>
                    <form action={setUserRole} style={{ display: 'flex', gap: 6 }}>
                      <input type="hidden" name="userId" value={u.id} />
                      <select name="role" defaultValue={u.role} style={{ padding: 6, borderRadius: 6, border: '1px solid var(--line)' }}>
                        <option value="registered">registered</option>
                        <option value="premium">premium</option>
                        <option value="admin">admin</option>
                      </select>
                      <button style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--wine)', background: 'var(--wine)', color: '#fff', cursor: 'pointer' }}>
                        Salva
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
