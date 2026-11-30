'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/api/auth/callback?next=/it/auth/update-password`,
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1>Recupera password</h1>
        {sent ? (
          <p>Se l&apos;email è registrata, riceverai un link per reimpostare la password.</p>
        ) : (
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
            <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
            <button type="submit" className="badge" style={{ border: 0, padding: '12px 16px', cursor: 'pointer' }}>Invia link</button>
          </form>
        )}
        {message && <p style={{ color: 'var(--wine)' }}>{message}</p>}
      </div>
    </main>
  );
}
