'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(error.message);
      return;
    }
    router.push('/it/account');
  }

  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 420 }}>
        <h1>Nuova password</h1>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <input type="password" required minLength={8} placeholder="Nuova password (min 8 caratteri)" value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }} />
          <button type="submit" className="badge" style={{ border: 0, padding: '12px 16px', cursor: 'pointer' }}>Aggiorna</button>
        </form>
        {message && <p style={{ color: 'var(--wine)' }}>{message}</p>}
      </div>
    </main>
  );
}
