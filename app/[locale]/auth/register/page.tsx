'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/it/auth/verify-email`,
      },
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <main className="section">
        <div className="wrap" style={{ maxWidth: 460 }}>
          <h1>Verifica la tua email</h1>
          <p>Ti abbiamo inviato un link di conferma a <strong>{email}</strong>. Cliccalo per attivare l&apos;account.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1>Registrati gratis</h1>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <input type="text" placeholder="Nome e cognome" value={fullName} onChange={(e) => setFullName(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
          <input type="password" required minLength={8} placeholder="Password (min 8 caratteri)" value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
          <button type="submit" className="badge" style={{ border: 0, padding: '12px 16px', cursor: 'pointer' }}>Crea account</button>
        </form>
        {message && <p style={{ color: 'var(--wine)' }}>{message}</p>}
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          La registrazione è separata dall&apos;iscrizione alla newsletter. I tuoi dati sono gestiti secondo l&apos;informativa privacy.
        </p>
      </div>
    </main>
  );
}
