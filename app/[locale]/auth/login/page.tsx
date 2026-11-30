'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { p } from '@/lib/paths';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      setMessage('Versione demo: login non attivo. La versione completa richiede registrazione su Supabase.');
      return;
    }
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(error.message);
      return;
    }
    window.location.href = p('/it/account');
  }

  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1>Accedi</h1>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}
          />
          <button type="submit" className="badge" style={{ border: 0, padding: '12px 16px', cursor: 'pointer' }}>
            Login
          </button>
        </form>
        {message && <p style={{ color: 'var(--wine)' }}>{message}</p>}
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          TODO Fase 4: registrazione, verifica email, recupero password, logout, eliminazione account.
        </p>
      </div>
    </main>
  );
}
