'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { p } from '@/lib/paths';

export default function AccountPanel({
  email,
  fullName,
  role,
  locale,
}: {
  email: string;
  fullName: string;
  role: string;
  locale: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(fullName);
  const [loc, setLoc] = useState(locale);
  const [newsletter, setNewsletter] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name, locale: loc })
      .eq('id', (await supabase.auth.getUser()).data.user!.id);
    if (error) setMsg(error.message);
    else setMsg('Profilo aggiornato.');
  }

  async function saveConsents() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('consents').upsert({
      user_id: user.id,
      newsletter,
      analytics,
      updated_at: new Date().toISOString(),
    });
    setMsg('Preferenze salvate.');
  }

  async function logout() {
    await fetch(p('/api/auth/signout'), { method: 'POST' });
    router.push('/it');
  }

  async function deleteAccount() {
    if (!confirm('Eliminare definitivamente l\'account e tutti i dati associati?')) return;
    const res = await fetch(p('/api/account/delete'), { method: 'POST' });
    if (res.ok) router.push('/it');
    else setMsg('Errore durante l\'eliminazione.');
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <section className="placeholder">
        <p><strong>Email:</strong> {email}</p>
        <p><strong>Livello di accesso:</strong> {role}</p>
      </section>

      <form onSubmit={saveProfile} className="placeholder" style={{ display: 'grid', gap: 10 }}>
        <h3 style={{ marginTop: 0 }}>Dati personali</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome e cognome"
          style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
        <select value={loc} onChange={(e) => setLoc(e.target.value)}
          style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}>
          <option value="it">Italiano</option>
          <option value="en">English</option>
        </select>
        <button className="badge" style={{ border: 0, padding: '10px 16px', cursor: 'pointer', justifySelf: 'start' }}>Salva profilo</button>
      </form>

      <div className="placeholder">
        <h3 style={{ marginTop: 0 }}>Privacy e preferenze</h3>
        <label style={{ display: 'block' }}>
          <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} /> Iscrizione newsletter
        </label>
        <label style={{ display: 'block' }}>
          <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Consenso analytics anonimi
        </label>
        <button className="badge" style={{ border: 0, padding: '10px 16px', cursor: 'pointer', marginTop: 10 }} onClick={saveConsents}>
          Salva preferenze
        </button>
      </div>

      <div className="placeholder" style={{ display: 'flex', gap: 12 }}>
        <button onClick={logout} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--paper)', cursor: 'pointer' }}>
          Logout
        </button>
        <button onClick={deleteAccount} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid var(--wine)', background: 'var(--wine)', color: '#fff', cursor: 'pointer' }}>
          Elimina account
        </button>
      </div>

      {msg && <p style={{ color: 'var(--wine)' }}>{msg}</p>}
    </div>
  );
}
