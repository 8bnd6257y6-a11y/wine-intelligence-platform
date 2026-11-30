'use client';

import { useState } from 'react';
import { p } from '@/lib/paths';

/** Iscrizione newsletter separata dalla registrazione (double opt-in lato server). */
export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(p('/api/newsletter/subscribe'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale: document.documentElement.lang }),
      });
      const data = await res.json();
      setMsg(res.ok ? data.message : data.error ?? 'Errore');
      if (res.ok) setEmail('');
    } catch {
      setMsg('Errore di rete');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="La tua email"
        style={{ flex: 1, minWidth: 220, padding: 12, border: '1px solid var(--line)', borderRadius: 8 }}
      />
      <button className="badge" disabled={loading} style={{ border: 0, padding: '12px 18px', cursor: 'pointer' }}>
        {loading ? 'Invio…' : 'Iscriviti'}
      </button>
      {msg && <p style={{ width: '100%', margin: 4, color: 'var(--muted)' }}>{msg}</p>}
    </form>
  );
}
